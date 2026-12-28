---
name: changelog-generator
description: Create or update CHANGELOG.md and release notes from git history - picks the version number, groups changes, and rewrites commits as plain-language notes people can use. Use when the user asks for a changelog, release notes, "what changed since the last release", app store update text, a version bump, or wants feature and version history added to a repo.
---

# Changelog generator

Turn git history into notes a user of the product understands. If the repo already generates its changelog (Changesets, release-please, semantic-release), run that tool instead.

## 1. Find the range

- **Start:** what the changelog last covered: its newest version, else the latest release tag (`git describe --tags --abbrev=0`), else ask for a date.
- **End:** the commit being released. For "what is live", use the deployed commit, not the branch head.
- Run `git fetch --tags` first, then `git log --no-merges --format='%h %ad %s%n%b' --date=short <start>..<end>`. Where a subject is vague, read the diff or the pull request. Don't guess.

**First changelog in a repo:** don't rebuild the whole history. Start with one entry for the current version that summarises what the product does today, then record changes from there. Backfill only if asked.

## 2. Choose the version

Use the repo's existing scheme. Otherwise use semantic versioning:

| Change | Bump | While below 1.0.0 |
| --- | --- | --- |
| Breaking | major | minor |
| New feature | minor | minor |
| Fixes and security only | patch | patch |

Sites and apps with no public API count a breaking change as one that forces users or operators to act. If the version is also stored in `package.json`, an app config or a plugin manifest, update them together.

## 3. Write the entry

Newest first, in `CHANGELOG.md`, in the [Keep a Changelog](https://keepachangelog.com) format:

```markdown
## [Unreleased]

## [1.4.0] - 2026-03-14

### Added
- Save a search and get an email when something new matches.

### Fixed
- Photos over 10 MB now upload.

### Security
- Updated the web framework to close a denial-of-service flaw.
```

- Sections: Added, Changed, Deprecated, Removed, Fixed, Security. Leave out empty ones.
- One line per change, saying what the reader can now do or no longer hits. Combine commits that make up one change.
- Skip refactors, tests, CI and docs unless they affect the reader. Skip anything reverted within the range.
- Features behind a switched-off flag are not released: leave them under Unreleased.
- Put breaking changes first, with what to do about them.
- Never include secrets, hostnames, customer names or how to exploit a flaw. Write security notes after the fix is live.
- Every line must trace to a commit in the range. Tell the user about any you were unsure of.

## 4. Publish only what was asked

Show the draft, then write the file. Tags, GitHub releases (`gh release create <tag> --notes-file <file>`) and store text need a clear request, because a tag may trigger a production deploy: check the workflows first.

**App stores:** same facts, shorter. Google Play allows 500 characters per language, the App Store 4,000.

**Keeping it current:** add a line under `[Unreleased]` in the same pull request as the change. At release, rename that heading to the version and date, and add a new empty `[Unreleased]`.

Idea from [changelog-generator](https://github.com/ComposioHQ/awesome-claude-skills/tree/master/changelog-generator) in ComposioHQ/awesome-claude-skills, written from scratch here.
