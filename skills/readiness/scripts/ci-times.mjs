#!/usr/bin/env node
// Lists each repo's slowest GitHub Actions jobs, and flags those over budget or getting slower. Reads only. Needs `gh`, signed in.
//   node ci-times.mjs [owner/repo ...] [--days 14] [--budget 15]     (no repo: the one in this folder)
// Exits 1 when a job is flagged, 2 when something could not be read.
import { execFileSync } from "node:child_process";

const GROWTH = 1.25;
const TOP = 5;
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// jobs: [{ name, start, minutes }]. "Now" is the median of the last three runs, "before" that of the earlier ones,
// so one slow run flags nothing. Growth of two minutes or less is noise.
export function summarise(jobs, budget = 15) {
  return Object.entries(Object.groupBy(jobs, (j) => j.name)).map(([name, runs]) => {
    const minutes = runs.sort((a, b) => b.start.localeCompare(a.start)).map((r) => r.minutes);
    const now = median(minutes.slice(0, 3));
    const before = minutes.length >= 6 ? median(minutes.slice(3)) : null;
    const flags = [];
    if (now > budget) flags.push(`over ${budget} min`);
    if (before !== null && now > before * GROWTH && now - before > 2) flags.push(`up ${Math.round((now / before - 1) * 100)}%`);
    return { name, runs: minutes.length, now, before, flags };
  }).sort((a, b) => b.now - a.now);
}

const gh = (...args) => execFileSync("gh", args, { encoding: "utf8", timeout: 30_000, stdio: ["ignore", "pipe", "pipe"] }).trim();
let token;
// Direct requests: starting `gh` for each run takes minutes.
async function api(path) {
  const res = await fetch(`https://api.github.com/${path}`, { headers: { authorization: `Bearer ${token ??= gh("auth", "token")}` }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res.json();
}

// GitHub lists at most 100 a page, and at most 1,000 runs for one search.
export async function all(path, key, get = api) {
  const items = [];
  for (let page = 1, batch; page === 1 || batch.length === 100; page++) {
    batch = (await get(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`))[key];
    items.push(...batch);
  }
  return items;
}

async function repoJobs(repo, days) {
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
  const queue = await all(`repos/${repo}/actions/runs?status=success&created=%3E%3D${since}`, "workflow_runs");
  if (queue.length >= 1000) console.error(`${repo}: only the newest 1,000 runs were read; use fewer --days`);
  const jobs = [];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let run; (run = queue.shift()); )
      for (const j of await all(`repos/${repo}/actions/runs/${run.id}/jobs`, "jobs"))
        // The event is part of the name: a release job often does more than the pull request job of the same name.
        if (j.conclusion === "success") jobs.push({ name: `${run.name} / ${j.name} (${run.event})`, start: j.started_at, minutes: (new Date(j.completed_at) - new Date(j.started_at)) / 60_000 });
  }));
  return jobs;
}

if (import.meta.main) {
  const args = process.argv.slice(2), repos = [], opt = { days: 14, budget: 15 };
  while (args.length) {
    const a = args.shift();
    const key = a.replace(/^--/, "");
    if (key !== a && key in opt && Number(args[0]) > 0) opt[key] = Number(args.shift());
    else if (/^[\w.-]+\/[\w.-]+$/.test(a)) repos.push(a);
    else { console.error("usage: node ci-times.mjs [owner/repo ...] [--days 14] [--budget 15]"); process.exit(2); }
  }
  let code = 0;
  console.log("| Repo | Job | Runs | Before | Now | Flag |\n| --- | --- | --- | --- | --- | --- |");
  for (const repo of repos.length ? repos : [gh("repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner")]) {
    try {
      const rows = summarise(await repoJobs(repo, opt.days), opt.budget);
      if (!rows.length) console.log(`| ${repo} | no successful runs in ${opt.days} days | | | | |`);
      for (const r of rows.filter((r, i) => i < TOP || r.flags.length)) {
        if (r.flags.length) code ||= 1;
        console.log(`| ${repo} | ${r.name.replaceAll("|", "\\|")} | ${r.runs} | ${r.before?.toFixed(1) ?? "-"} | ${r.now.toFixed(1)} | ${r.flags.join(", ") || "-"} |`);
      }
    } catch (e) { code = 2; console.log(`| ${repo} | could not be read: ${e.message} | | | | |`); }
  }
  process.exitCode = code;
}
