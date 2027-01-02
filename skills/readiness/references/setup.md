# Setting up one project

Works for a new or an existing project. `project-starter` runs it as part of its baseline.

1. **List the checks that exist.** Look at package scripts, CI jobs, release docs and CLAUDE.md. For each one note how long it takes, whether it writes data, and what it needs (login, port, live site, secret names).
   - New project: start with unit tests, build and the baseline scans (Gitleaks, Trivy, Semgrep, dependency audit). Add browser and speed checks when there are pages to test.
   - A required check that doesn't exist yet is a gap. Report it; don't quietly leave it out.
2. **Write `readiness.config.json`** using the rules in `SKILL.md`. Run the runner with `--list` to validate it.
3. **Add one line to the project's CLAUDE.md:** "Release checks: use the `readiness` skill (`readiness.config.json`). Add new release checks there." If the project already has its own readiness script, make the config call its parts, and keep the old command working until both give the same results.
4. **Run it once in full.** Sort each failure into one of three:
   - *Setup:* a missing tool, a clash between checks, a rate limit. Fix the config.
   - *Real:* a bug the check caught. Report it; fix it separately from this setup.
   - *Expected for now:* such as "is this live" before a deploy. Say so.
5. **Prove the parallel run is honest.** Run any check that failed only in the parallel run again on its own. If it passes alone, it needs a `lock` or `exclusive`.
6. **Check CI speed** with `scripts/ci-times.mjs` and the CI section in `SKILL.md`. Make it a separate commit or pull request, so it can be undone alone.

**Done when:** `--list` works, one full run has a report, every failure is sorted as above, and the time against the one-after-another time is recorded in the pull request.

Don't change what a check tests, loosen a limit, or weaken an assertion to get a pass.
