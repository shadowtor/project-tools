import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkConfig, defaultMax, main, schedule, verdict } from "./readiness.mjs";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test("shared lanes overlap up to the cap, a lock never overlaps itself, exclusive lanes run alone and last", async () => {
  const lanes = [{ name: "a", lock: "db" }, { name: "b", lock: "db" }, { name: "c" }, { name: "d" }, { name: "x", exclusive: true }, { name: "e" }];
  const active = new Set();
  let peak = 0;
  const order = [];
  const res = await schedule(lanes, 3, async (l) => {
    active.add(l); order.push(l.name); peak = Math.max(peak, active.size);
    assert.ok([...active].filter((o) => o.lock === "db").length <= 1);
    if (l.exclusive) assert.equal(active.size, 1);
    await wait(15); active.delete(l);
    return { name: l.name };
  });
  assert.equal(peak, 3);
  assert.equal(order.at(-1), "x");
  assert.deepEqual(res.map((r) => r.name), ["a", "b", "c", "d", "x", "e"]);
});

test("verdict: only a clean full pass on unchanged code is READY", () => {
  const ok = { results: [{ result: "pass" }], full: true, clean: true, moved: false };
  assert.equal(verdict(ok), "READY");
  assert.equal(verdict({ ...ok, full: false }), "PARTIAL");
  assert.equal(verdict({ ...ok, clean: false }), "PARTIAL");
  assert.equal(verdict({ ...ok, results: [{ result: "timeout" }] }), "NOT READY");
  assert.equal(verdict({ ...ok, moved: true }), "STALE");
});

test("config typos are refused and the default cap never reaches 0", () => {
  assert.throws(() => checkConfig({ lanes: [{ name: "a", run: "x", exclusiv: true }] }), /unknown key/);
  assert.throws(() => checkConfig({ lanes: [{ name: "a", run: "x" }, { name: "a", run: "y" }] }), /duplicate/);
  assert.throws(() => checkConfig({ lanes: [] }));
  assert.equal(defaultMax(16, 1e8), 1);
  assert.equal(defaultMax(4, 64e9), 2);
});

test("end to end: pass, fail, timeout, --failed and stale", async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "readiness-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
  const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { cwd, stdio: "ignore" });
  const write = (lanes) => writeFileSync(join(cwd, "readiness.config.json"), JSON.stringify({ maxParallel: 2, lanes }));
  const commit = () => { git("add", "readiness.config.json"); git("commit", "-qm", "x"); };
  const run = (...a) => main(a, { cwd, log: () => {} });
  const latest = () => JSON.parse(readFileSync(join(cwd, ".readiness/latest.json"), "utf8"));
  git("init", "-q");
  write([{ name: "ok", run: 'node -e "console.log(process.env.HI)"', env: { HI: "hello" } }]); commit();
  assert.equal(await run(), 0);
  assert.match(readFileSync(latest().results[0].log, "utf8"), /hello/);
  const first = latest().results[0].log;
  writeFileSync(join(cwd, "new.js"), ""); // a new file is not in the commit, so the commit is not proven
  assert.equal(await run(), 3);
  assert.notEqual(latest().results[0].log, first);
  rmSync(join(cwd, "new.js"));

  write([{ name: "ok", run: "node -e 0" }, { name: "bad", run: 'node -e "process.exit(4)"' }, { name: "slow", run: 'node -e "setTimeout(()=>{},20000)"', timeoutMin: 0.02 }]); commit();
  assert.equal(await run(), 1);
  assert.deepEqual(latest().results.map((r) => r.result), ["pass", "fail", "timeout"]);
  assert.equal(await run("--failed"), 1);
  assert.deepEqual(latest().results.map((r) => r.name), ["bad", "slow"]);
  assert.equal(await run("--only", "ok"), 3);
  await assert.rejects(run("--only", "nope"), /unknown lane/);

  write([{ name: "edits", run: `node -e "require('fs').appendFileSync('readiness.config.json',' ')"` }]); commit();
  assert.equal(await run(), 1);
  assert.equal(latest().status, "STALE");
});
