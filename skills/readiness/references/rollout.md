# Moving existing projects over

The runner lives in this skill, so projects never hold a copy of it. Each project holds only `readiness.config.json`. Updating the plugin updates the runner everywhere; only the configs and CI pins are per project.

## 1. See where things stand

```
node <skill folder>/scripts/survey.mjs <projects folder>          # every project
node <skill folder>/scripts/survey.mjs <projects folder> --todo   # only those left
```

It reads only, and lists worktrees once. Show the user the table and let them pick. Suggest the active projects with the slowest checks first, and leave out old or archived ones.

## 2. Move them in small groups

One project first, then groups of up to three. Fix what the first one teaches in this skill before going on.

Give each project its own session if the tool for that is available, otherwise do them one after another. Setup and reading can overlap. **Full readiness runs on one computer can't:** each one already uses the whole machine, so run them one at a time.

Before touching a project, check that no other session is working in it. Use a separate worktree and branch if so.

Brief for each project:

```
Set up parallel readiness checks in this project with the project-tools `readiness` skill.
Follow its references/setup.md on a new branch in a separate worktree, from the branch this project normally works from.
Do not change what any check tests, fix unrelated bugs, deploy, or touch production.
Before the full run, ask me: other projects may be using this computer.
Done when setup.md's "Done when" list is met. Report: checks set up, the time against one-after-another, failures sorted as setup / real / expected, and gaps.
Commit on the branch. Ask before pushing.
```

## 3. CI

Projects that use the shared `image-deploy.yml` can also build while their tests run (see `project-starter`'s `references/deploy.md`). That needs the shared workflow release that has `build-only`. The survey's "Shared CI version" column shows who is behind.

## 4. Keep it current

- Run the survey again after each group. `broken config` means the config no longer matches the runner.
- When a check is added to a project, add it to its config in the same pull request.
- When the runner changes, run `--list` in each project that is set up, before relying on it.
