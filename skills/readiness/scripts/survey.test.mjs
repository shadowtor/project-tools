import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findRepos, inspect } from "./survey.mjs";

test("finds each project once and reports its setup", () => {
  const root = mkdtempSync(join(tmpdir(), "survey-"));
  const put = (p, text) => { mkdirSync(join(root, p, ".."), { recursive: true }); writeFileSync(join(root, p), text); };
  for (const r of ["a", "group/b", "c"]) mkdirSync(join(root, r, ".git"), { recursive: true });
  put("a-worktree/.git", "gitdir: elsewhere");
  put("a/readiness.config.json", '{"lanes":[{"name":"unit","run":"npm test"}]}');
  put("a/package.json", '{"scripts":{"test":"x","test:e2e":"x","dev":"x","builder":"x"}}');
  put("a/.github/workflows/d.yml", "uses: o/r/.github/workflows/image-deploy.yml@0123456789 # v1.3.0\nuses: o/r/.github/workflows/image-deploy.yml@0123456789 # v1.3.0\n");
  put("c/readiness.config.json", '{"lanes":[]}');
  assert.deepEqual(findRepos(root).sort(), ["a", join("group", "b"), "c"].map((p) => join(root, p)).sort());
  assert.deepEqual(inspect(join(root, "a")), { status: "ready (1 checks)", last: "no commits", ci: "v1.3.0", scripts: "test, test:e2e" });
  assert.equal(inspect(join(root, "group", "b")).status, "to do");
  assert.match(inspect(join(root, "c")).status, /^broken config/);
});
