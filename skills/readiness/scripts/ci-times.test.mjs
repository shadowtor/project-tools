import test from "node:test";
import assert from "node:assert/strict";
import { all, summarise } from "./ci-times.mjs";

// Oldest first.
const job = (name, ...minutes) => minutes.map((m, i) => ({ name, start: `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00Z`, minutes: m }));
const flags = (...jobs) => Object.fromEntries(summarise(jobs.flat()).map((r) => [r.name, r.flags]));

test("flags jobs over budget and jobs that got slower, and only those", () => {
  assert.deepEqual(flags(job("slow", 16, 16, 16), job("grew", 8, 8, 8, 11, 11, 11), job("steady", 8, 8, 8, 9, 9, 9)), {
    slow: ["over 15 min"], grew: ["up 38%"], steady: [],
  });
});

test("ignores one odd run, a small job's noise and a job with too little history", () => {
  assert.deepEqual(flags(job("odd", 8, 8, 8, 8, 30, 8), job("tiny", 0.5, 0.5, 0.5, 1, 1, 1), job("new", 2, 9, 9)), { odd: [], tiny: [], new: [] });
});

test("uses the newest runs as now, whatever order they arrive in, slowest job first", () => {
  const rows = summarise([...job("a", 1, 1, 1, 20, 20, 20).reverse(), ...job("b", 30, 30)]);
  assert.deepEqual(rows.map((r) => [r.name, r.before, r.now]), [["b", null, 30], ["a", 1, 20]]);
});

test("reads every page", async () => {
  const sizes = [100, 100, 7], asked = [];
  const get = async (path) => { asked.push(path); return { runs: Array(sizes[asked.length - 1]).fill(0) }; };
  assert.equal((await all("x?a=1", "runs", get)).length, 207);
  assert.deepEqual(asked, [1, 2, 3].map((n) => `x?a=1&per_page=100&page=${n}`));
});
