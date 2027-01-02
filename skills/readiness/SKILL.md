---
name: readiness
description: Run a project's readiness, pre-release or pre-deploy checks in parallel instead of one after another - scripts side by side through a bundled runner, review work through report-only subagents, one report at the end. Also sets up a new or existing project's readiness.config.json, rolls the system out across many projects and shows which are done, and finds what is slow in CI. Use whenever the user asks for a readiness check, release gate, pre-deploy or go-live tests, a full test pass, "is this ready to ship", says those checks take too long, or wants to "set up readiness" or "roll out readiness to my other projects".
---

# Readiness

Runs every check the project already has, sooner. It never drops, samples or shortens a check to save time.

The runner is `scripts/readiness.mjs` in this skill's folder. It needs Node 24.2 or later and no packages. Run it from the project root:

```
node <skill folder>/scripts/readiness.mjs            # everything
node <skill folder>/scripts/readiness.mjs --list     # what would run, and how
node <skill folder>/scripts/readiness.mjs --only unit,build
node <skill folder>/scripts/readiness.mjs --failed   # what failed last time
```

Results go to `.readiness/` (it ignores itself in git): one log per check, and `report.md`.

| Result | Exit | Meaning |
| --- | --- | --- |
| READY | 0 | Every check passed, on one clean commit |
| PARTIAL | 3 | What ran passed, but it was a subset or the tree had uncommitted or new files |
| NOT READY | 1 | Something failed or timed out |
| STALE | 1 | The code changed during the run, so it proves nothing |
| (error) | 2 | The config or the arguments are wrong |

## Running a readiness check

1. **Fix the commit.** Commit first. If anyone (or another session) may edit the checkout during the run, use a separate git worktree and install its dependencies there.
2. **Check that the live site is that commit** before testing it. Checks against a site running older code prove nothing about this one.
3. **Start the runner in the background** and start the review agents in the same message.
4. **Review agents.** One subagent per review this release needs, such as security, UI, copy or legal. Use only the ones the project's rules ask for. Give each: the commit, the changed files, the one skill or checklist to follow, and what done looks like. Each one **reports only**: no edits, commits, deploys or changes to live data. Reviews that need a browser share the machine and the site's rate limit with the runner, so start them after the screenshot checks. Subagents are enough here; separate chats only help when the user wants to steer one.
5. **Merge the results** into one list: check, finding, evidence, fix. Remove duplicates. Confirm a serious finding yourself before reporting it.
6. **Fix in one place.** One agent (normally you) makes the fixes, following the project's approval rules.
7. **Rerun what failed plus whatever the fix touched**, using `--failed` and `--only`. Deploy first if those checks test the live site.
8. **One full run on the final commit** before release. Only `READY`, with no open review findings, counts as ready.

Report the result, the commit, total time against the one-after-another time, and anything not checked. Report a failure as a failure: don't rerun a check until it happens to pass. If it passes on a second run with nothing changed, say it is flaky.

## Setting up a project

Follow `references/setup.md` for one project, new or existing. To move many existing projects over, or see which are done, follow `references/rollout.md`.

Create `readiness.config.json` in the project root from checks that already exist: package scripts, CI jobs, release docs. Don't invent new ones unless asked.

```json
{
  "maxParallel": 6,
  "lanes": [
    { "name": "e2e-read", "run": "npx playwright test --grep-invert @writes" },
    { "name": "e2e-write", "run": "npx playwright test --grep @writes --workers 1", "lock": "test-data", "timeoutMin": 60 },
    { "name": "unit", "run": "npm test" },
    { "name": "build", "run": "npm run build", "env": { "DATABASE_URL": "postgresql://build:build@localhost:5432/build" } },
    { "name": "lighthouse", "run": "node scripts/lighthouse.mjs", "exclusive": true }
  ]
}
```

- **Order:** put the slowest first. Checks start from the top as slots free up.
- **`lock`:** checks with the same lock never overlap. Use one for anything they share: a database they write to, a signed-in browser profile, a port, a build folder. Give CPU-heavy checks (unit suite, build, code scan) one lock too: running them together makes tests with time limits fail.
- **`exclusive`:** runs alone at the end. Use it for speed measurements, which other work would distort, and for probes that send a burst of requests to a rate-limited site.
- **`timeoutMin`:** 30 by default.
- **`maxParallel`:** a ceiling. The runner goes lower when memory is short (about 1.5 GB per check). `--max` overrides both.
- **Secrets:** never in this file. Checks inherit the shell's environment.
- Every command must exit non-zero when its check fails, must not edit tracked files, and must write its output to a git-ignored folder.

Before running browser checks side by side, look for:

- **Rate limits.** Parallel pages come from one IP address. A burst of 429s looks like broken pages. Cut repeated calls or lower the parallel count; don't loosen the site's limits.
- **Shared data.** Split tests that only read from tests that write, then lock the writers.
- **Someone else deploying.** Add the "is this commit live" check twice: first, and last with `exclusive`, so a deploy in the middle of the run is caught.
- **Files the run creates.** Exclude `.readiness/` from scanners that read the whole folder.
- **Parallelism inside a check.** A check that opens 4 browsers counts as one slot, so allow for that.

Then prove it: compare one parallel run with a one-by-one run. The results must match, not only the time.

## When CI is the slow part

The budget is 15 minutes for any one pull request job. List the slowest jobs, and flag those over budget or more than 25% (and two minutes) slower than they were:

```
node <skill folder>/scripts/ci-times.mjs owner/repo owner/other-repo     # no repo: the one in this folder
```

It reads the last 14 days through a signed-in `gh` and exits 1 when something is flagged. A release job that is slow on purpose, such as a full screen-size sweep, can stay; say so in the report.

Fix a flagged job by making the same tests finish sooner. Never drop, skip or shorten one. Read the step timings of a few recent runs before changing anything: `gh run view <id> --json jobs`. Usual causes:

- **Everything runs in one job.** Split the slow suite with a matrix and `--shard=${{ matrix.part }}/3`, each part with its own database. If branch rules require the old job name, keep a job with that name that has `if: always()`, needs the parts, and fails unless each result is `success`: a skipped required check counts as passing.
- **Each test file starts its own database server.** Start one per run and give each file its own database in it, copied from a migrated template.
- **More test workers than cores.** They starve each other. Use one per core.
- **Every screen size on every pull request.** Check a phone and a desktop size there, and all sizes nightly and before a release.
- **Uploads that send one file at a time**, such as source maps. Send several at once.
- **The image build waits for the tests.** Build it at the same time and deploy only when both pass.
- **A cache that costs more than it saves.** Compare the restore and save time with a clean install.
- **Every build stage is exported to the cache.** With Docker buildx, `mode=min` exports only the final image's layers.

Test a shared workflow change on one project before moving the others to it.
