---
name: git-pushing
description: Commit and push work safely - checks what is staged, keeps secrets and unrelated files out, writes a conventional commit message from the real diff, and pushes to a feature branch rather than the default one. Use when the user says "commit and push", "push this", "push my changes", "save this to GitHub", or asks to commit finished work.
---

# Git pushing

Get finished work onto the remote with a clear commit and nothing in it that shouldn't be there. The repo's own rules (CLAUDE.md, CONTRIBUTING, commit hooks) win over this file.

## Steps

1. **Look first.** Run `git status -sb`, `git diff`, `git diff --cached`, and `git log --oneline -10` for the repo's message style. If nothing changed and nothing is unpushed, say so and stop.
2. **Check the branch.** On `main`, `master` or another protected or deploying branch, create `<type>/<short-name>` first. Commit there directly only if the user named that branch. Check whether a push to the branch triggers a deploy; if it does, say so before pushing.
3. **Stage by name.** `git add <paths>` for the files that belong to this task, including new ones. Never `git add .` or `-A`: other people or sessions may have work in the same folder. Mention anything left out.
4. **Check the staged diff.** Read `git diff --cached`. Stop on `.env*` files, keys, tokens, dumps, large binaries, debug code or merge markers. Run `gitleaks git --staged --redact` when it is installed. If a real secret was ever committed, tell the user it needs rotating; removing the line is not enough.
5. **Commit.** One commit per logical change:
   - `type(scope): what changed`, imperative, about 72 characters or less. Types: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci`, `chore`.
   - Mark breaking changes with `!` and a `BREAKING CHANGE:` footer. Security fixes use `fix(security)`.
   - Add a body only when the reason isn't obvious. Say why, not which files.
   - Keep the attribution trailers your setup asks for.
   - These messages feed `changelog-generator`, so describe the effect, not "update 3 files".
6. **Push.** `git push -u origin HEAD` for a new branch, otherwise `git push`. If it is rejected, `git fetch` and look at what is new, then rebase or merge.
7. **Report.** Branch, commit, and the pull request link if one exists. Offer a pull request; don't open one unasked.

## Never

- Force-push a shared branch, or use `--no-verify` to get past a failing hook. Fix the cause. On your own branch, use `--force-with-lease`, and only if the user agreed.
- Push when the user asked only for a commit.
- Claim tests passed unless they ran on this commit.

Idea from [git-pushing](https://github.com/mhattingpete/claude-skills-marketplace/tree/main/engineering-workflow-plugin/skills/git-pushing) by mhattingpete, rewritten here: the original stages every file and pushes to the current branch.
