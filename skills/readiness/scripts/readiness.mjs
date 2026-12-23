#!/usr/bin/env node
// Runs a project's readiness checks side by side where that is safe, and one at a time where it is not.
//   node readiness.mjs [--config readiness.config.json] [--only a,b | --failed] [--max N] [--list]
// Exit: 0 READY, 3 PARTIAL (all passed, but not a full run on a clean tree), 1 NOT READY or STALE, 2 bad config.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism, freemem } from "node:os";
import { join, resolve } from "node:path";

const KEYS = ["name", "run", "lock", "exclusive", "timeoutMin", "env"];

export function checkConfig(cfg) {
  if (!Array.isArray(cfg?.lanes) || !cfg.lanes.length) throw new Error("config needs a non-empty `lanes` list");
  const seen = new Set();
  for (const l of cfg.lanes) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(l.name ?? "")) throw new Error(`bad lane name: ${JSON.stringify(l.name)}`);
    if (seen.has(l.name)) throw new Error(`duplicate lane: ${l.name}`);
    seen.add(l.name);
    if (typeof l.run !== "string" || !l.run.trim()) throw new Error(`${l.name}: \`run\` must be a command`);
    const unknown = Object.keys(l).filter((k) => !KEYS.includes(k));
    if (unknown.length) throw new Error(`${l.name}: unknown key ${unknown.join(", ")}`); // a typo in `exclusive` would run it in parallel
    if (l.timeoutMin !== undefined && !(l.timeoutMin > 0)) throw new Error(`${l.name}: timeoutMin must be above 0`);
  }
  if (cfg.maxParallel !== undefined && !(Number.isInteger(cfg.maxParallel) && cfg.maxParallel > 0)) throw new Error("maxParallel must be a whole number above 0");
  return cfg;
}

// Shared lanes fill the free slots, one per lock name at a time; exclusive lanes then run alone, in order.
export async function schedule(lanes, max, runLane) {
  const queue = lanes.filter((l) => !l.exclusive);
  const active = new Map();
  const results = [];
  while (queue.length || active.size) {
    const locks = new Set([...active.keys()].map((l) => l.lock).filter(Boolean));
    const i = active.size < max ? queue.findIndex((l) => !l.lock || !locks.has(l.lock)) : -1;
    if (i >= 0) {
      const [lane] = queue.splice(i, 1);
      active.set(lane, runLane(lane).then((r) => (active.delete(lane), results.push(r))));
    } else await Promise.race(active.values());
  }
  for (const lane of lanes.filter((l) => l.exclusive)) results.push(await runLane(lane));
  return lanes.map((l) => results.find((r) => r.name === l.name));
}

export function verdict({ results, full, clean, moved }) {
  if (moved) return "STALE";
  if (results.some((r) => r.result !== "pass")) return "NOT READY";
  return full && clean ? "READY" : "PARTIAL";
}

export function defaultMax(cpus = availableParallelism(), free = freemem()) {
  // shortcut: assumes about 1.5 GB per lane (a browser or a build), pass --max if a project differs.
  return Math.max(1, Math.min(Math.floor(cpus / 2), Math.floor(free / 1.5e9)));
}

function killTree(child) {
  if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  else try { process.kill(-child.pid, "SIGKILL"); } catch { /* already gone */ }
}

const children = new Set();
function runCommand(lane, { cwd, dir, log }) {
  return new Promise((done) => {
    const start = Date.now();
    const file = join(dir, `${lane.name}.log`);
    const out = createWriteStream(file);
    let timedOut = false;
    log(`start  ${lane.name}`);
    const child = spawn(lane.run, { cwd, shell: true, detached: process.platform !== "win32", windowsHide: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...lane.env } });
    children.add(child);
    child.stdout.pipe(out, { end: false });
    child.stderr.pipe(out, { end: false });
    const timer = setTimeout(() => { timedOut = true; killTree(child); }, (lane.timeoutMin ?? 30) * 60_000);
    const finish = (code, err) => {
      if (!children.delete(child)) return;
      clearTimeout(timer);
      if (err) out.write(`\n${err.message}\n`);
      out.end(() => {
        const result = timedOut ? "timeout" : code === 0 ? "pass" : "fail";
        const seconds = Math.round((Date.now() - start) / 1000);
        log(`${result.padEnd(6)} ${lane.name} (${seconds}s)`);
        done({ name: lane.name, result, exit: code, seconds, log: file });
      });
    };
    child.on("error", (e) => finish(null, e));
    child.on("close", (code) => finish(code));
  });
}

export function reportText({ status, sha, startedAt, wall, max, results, clean, full, only }) {
  const sum = results.reduce((a, r) => a + r.seconds, 0);
  const notes = [!clean && "the working tree had uncommitted changes", !full && `only these lanes ran: ${only.join(", ")}`].filter(Boolean);
  return [
    `# Readiness: ${status}`, "",
    `- Commit: ${sha}`, `- Started: ${startedAt}`,
    `- Took ${wall}s with up to ${max} lanes at once; one after another would be about ${sum}s`,
    ...notes.map((n) => `- Not a full proof: ${n}`), "",
    "| Lane | Result | Seconds | Log |", "| --- | --- | --- | --- |",
    ...results.map((r) => `| ${r.name} | ${r.result} | ${r.seconds} | ${r.name}.log |`), "",
  ].join("\n");
}

export async function main(argv, { cwd = process.cwd(), log = console.log } = {}) {
  const val = (n) => { const i = argv.indexOf(n); return i < 0 ? undefined : argv[i + 1]; };
  const git = (...a) => execFileSync("git", a, { cwd, encoding: "utf8" }).trim();
  const cfg = checkConfig(JSON.parse(readFileSync(resolve(cwd, val("--config") ?? "readiness.config.json"), "utf8")));
  const root = join(cwd, ".readiness");
  const latest = join(root, "latest.json");

  let only = val("--only")?.split(",");
  if (argv.includes("--only") && !only?.every(Boolean)) throw new Error("--only needs lane names");
  if (argv.includes("--failed")) {
    if (!existsSync(latest)) throw new Error("--failed: no earlier run found");
    only = JSON.parse(readFileSync(latest, "utf8")).results.filter((r) => r.result !== "pass").map((r) => r.name);
    if (!only.length) return log("nothing failed last time"), 0;
  }
  const missing = (only ?? []).filter((n) => !cfg.lanes.some((l) => l.name === n));
  if (missing.length) throw new Error(`unknown lane: ${missing.join(", ")}`);
  const lanes = only ? cfg.lanes.filter((l) => only.includes(l.name)) : cfg.lanes;
  if (argv.includes("--list")) {
    for (const l of lanes) log(`${l.name.padEnd(22)} ${l.exclusive ? "alone" : l.lock ? `lock:${l.lock}` : "parallel"}  ${l.run}`);
    return 0;
  }
  const max = Number(val("--max") ?? Math.min(cfg.maxParallel ?? Infinity, defaultMax())); // the config is a ceiling: low free memory lowers it
  if (!(Number.isInteger(max) && max > 0)) throw new Error("--max must be a whole number above 0");

  const sha = git("rev-parse", "HEAD");
  const dirty = () => git("status", "--porcelain", "--untracked-files=all");
  const before = dirty();
  const startedAt = new Date().toISOString();
  const dir = join(root, `${startedAt.slice(0, 23).replace(/[:T.]/g, "-")}-${sha.slice(0, 7)}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(root, ".gitignore"), "*\n");
  log(`${lanes.length} lanes on ${sha.slice(0, 7)}, up to ${max} at once`);

  const stop = () => { for (const c of children) killTree(c); process.exit(1); };
  process.once("SIGINT", stop).once("SIGTERM", stop);
  const t0 = Date.now();
  const results = await schedule(lanes, max, (l) => runCommand(l, { cwd, dir, log }));
  process.off("SIGINT", stop).off("SIGTERM", stop);

  const moved = git("rev-parse", "HEAD") !== sha || dirty() !== before;
  const run = { sha, startedAt, wall: Math.round((Date.now() - t0) / 1000), max, results, clean: !before, full: !only, only: lanes.map((l) => l.name) };
  run.status = verdict({ ...run, moved });
  writeFileSync(join(dir, "report.md"), reportText(run));
  writeFileSync(latest, JSON.stringify(run, null, 1));
  log(`${run.status}: ${join(dir, "report.md")}`);
  if (moved) log("the code changed while checks were running, so this result proves nothing; run it in a separate worktree, and git-ignore any files the checks create");
  return { READY: 0, PARTIAL: 3 }[run.status] ?? 1;
}

if (import.meta.main) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 2; });
}
