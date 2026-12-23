#!/usr/bin/env node
// Lists the git projects under a folder and whether each is set up for readiness checks. Reads only.
//   node survey.mjs <folder> [--todo]
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { checkConfig } from "./readiness.mjs";

const SKIP = new Set(["node_modules", "dist", "build", "vendor"]);
const CHECK = /^(test|e2e|lint|typecheck|check|build|readiness)(:|$)/;

// A worktree has a `.git` file, not a folder, so each project is listed once.
export function findRepos(root, depth = 3) {
  const git = join(root, ".git");
  if (existsSync(git)) return statSync(git).isDirectory() ? [root] : [];
  if (!depth) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith(".") && !SKIP.has(d.name))
    .flatMap((d) => findRepos(join(root, d.name), depth - 1));
}

export function inspect(dir) {
  const read = (p) => { try { return readFileSync(join(dir, p), "utf8"); } catch { return null; } };
  const cfg = read("readiness.config.json");
  let status = "to do";
  if (cfg !== null) try { status = `ready (${checkConfig(JSON.parse(cfg)).lanes.length} checks)`; } catch (e) { status = `broken config: ${e.message}`; }
  let scripts = [];
  try { scripts = Object.keys(JSON.parse(read("package.json")).scripts ?? {}).filter((s) => CHECK.test(s)); } catch { /* not a Node project */ }
  const wf = join(dir, ".github", "workflows");
  const text = existsSync(wf) ? readdirSync(wf).filter((f) => /\.ya?ml$/.test(f)).map((f) => read(join(".github", "workflows", f))).join("\n") : "";
  const pins = [...new Set([...text.matchAll(/image-deploy\.yml@(\S+)(?:[ \t]*#[ \t]*(\S+))?/g)].map((m) => m[2] ?? m[1].slice(0, 7)))];
  let last = "no commits";
  try { last = execFileSync("git", ["log", "-1", "--format=%cs"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { /* empty repo */ }
  return { status, last, ci: pins.join(", ") || "-", scripts: scripts.join(", ") || "-" };
}

if (import.meta.main) {
  const [root, flag] = process.argv.slice(2);
  if (!root || !existsSync(root)) { console.error("usage: node survey.mjs <folder> [--todo]"); process.exit(2); }
  const rows = findRepos(root).map((d) => ({ name: relative(root, d).replaceAll("\\", "/") || ".", ...inspect(d) }))
    .filter((r) => flag !== "--todo" || !r.status.startsWith("ready"))
    .sort((a, b) => b.last.localeCompare(a.last));
  console.log("| Project | Readiness | Last commit | Shared CI version | Check scripts |\n| --- | --- | --- | --- | --- |");
  for (const r of rows) console.log(`| ${r.name} | ${r.status} | ${r.last} | ${r.ci} | ${r.scripts} |`);
}
