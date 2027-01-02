# CLAUDE.md template

Add the sections that apply; skip the rest. Keep it short - run `claude-md-cleanup` afterwards. Each block is a preference of the author; adjust to the user's stated ones.

## Editing discipline
- Before editing any file, read it first. Before modifying a function, grep for all callers. Research before you edit.
- Do not read or search `node_modules`, `.git`, `dist`, `__pycache__` unless asked.

## Verification
- Before asking a human to verify behaviour that a browser tool (Playwright, Chrome DevTools MCP) can observe, drive the tool first and check whether the problem is reproducible. Escalate to a human only for things automation can't cover (physical device, third-party auth flow, subjective taste).

## Process rules (fewer manual checks)

Goal: fewer manual checks by the developer. When spawning a sub-agent, give it the goal, a "done when", and only the rules its task needs; don't paste this whole list into each one.

- **Logged-in checks:** when a review needs a signed-in session, open the page in the browser pane and ask the developer to sign in there, then test it yourself (or use Playwright with a saved login state). Don't hand the check back. Why: it is a check you can do, and handing it back costs the developer time.
- **One completion check per phase:** at the end of a phase run a single check, picking only what the phase touched: `/ponytail:ponytail-review` on the diff; the UI review below if UI changed; the performance gate if it is a release; the security gate before merge. Don't run `ponytail-review`, `code-review` and a Codex review on the same diff. Why: each extra reviewer adds cost and rarely finds more once one has passed.
- **UI reviews:** the goal is UI that looks designed, not generic. Run `/hallmark` first and loop fix → re-review until it reports no open issues (if the same finding survives 3 rounds, stop and ask the developer). Then run `/design:design-critique` once and fix what it raises. Why: Hallmark cheaply catches AI-looking defaults; the critique adds a second view.
- **Design rules:** follow the `ux-details-builder` skill's `references/design-rules.md` (project-tools repo) when designing or building UI, and check it in every UI review. Walk every row of the ID'd table; report failures as `ID | where | fix`. Why: the table is the shared standard, and a full walk is what makes it catch the small details.
- **Design taste:** before any design work (UI, brand, graphics, fashion, product, game), read `~/.claude/design-taste.md` and the project's `docs/design-taste.md` and follow their rules. If they don't cover this kind of design yet, run `/project-tools:design-taste` before the first design of a new project or a redesign. Skip the vote for small changes to an existing design. Why: they hold what the developer said they like and dislike, so it isn't guessed.
- **Viewport matrix for every UI review** (browser pane or Playwright, screenshot each): phone, iPhone ~390×844 and Samsung ~360×780 / ~412×915; tablet/laptop, iPad ~820×1180, 1280×720 and 1920×1080; desktop, standard 2560×1440 and ultrawide 3440×1440. Done when there is no horizontal scroll, clipped text, overlapping controls or undersized tap targets at any size. Why: layouts break at sizes nobody opened.
- **Light and dark mode on every site:** follow `prefers-color-scheme` with a user toggle, and check both themes in UI reviews. Why: people expect their device setting to be honoured, and one theme is often left broken.
- **Loading states:** anything slow gets a skeleton or animated placeholder, never a blank area, frozen area or layout shift. Why: blank or jumping areas read as broken and hurt layout-shift scores.
- **Mobile feels like an app:** thumb-reachable primary navigation (e.g. a bottom tab bar), large tap targets, safe-area insets, no hover-only controls. Why: most visitors are on phones, and hover and small targets don't work there.
- **PWAs:** every site ships as an installable PWA. A site with a public side and a staff/admin dashboard ships two PWAs, one for public/customers/viewers and one for staff/admin, each with its own manifest, name, icon, scope and start URL. Why: installable sites feel like apps, and staff and customers should not share one install.
- **Install prompt:** web-first apps with sign-in get a public install steps page, a "Get the app" bar shown once per device to signed-in people, and permanent links in the menu, footer and account page. Skip it where the main product is a desktop or phone app. Follow `install-and-consent.md` in the `project-starter` skill. Why: most people don't know a site can be installed, and iPhones never offer it.
- **Small cookie notice:** none if only essential cookies and device storage are used. Otherwise one sentence, two same-size buttons (same style too if the site serves the EU or UK) and a "Manage choices" link in a small corner card, never a full-width sheet or a dimmed page. Follow the same file. Why: large notices cover the page and push people to click anything.
- **Release performance gate:** run PageSpeed Insights / Lighthouse (`/pagespeed-insights`, `/core-web-vitals`, or the Lighthouse tool for pre-launch or password-gated pages) on every release, mobile and desktop, and fix the issues it finds before shipping. Why: speed regressions are invisible in code review.
- **Liveliness:** use `/animejs`, `/animated-component-libraries` and `/userinterface-wiki` where motion or polish would help, respecting `prefers-reduced-motion`. Why: small motion makes a site feel finished, but must not harm people sensitive to it.
- **Review animations visually, not just in code:** when reviewing animations or motion you built, record the page (Playwright `recordVideo` or a browser screencast) while triggering the animation, split the recording into frames (e.g. `ffmpeg -i rec.webm -vf fps=15 frames/%04d.png`), and look at the key frames to judge timing, easing, jank, layout shift and the end state. Do this at a phone and a desktop size, and check the `prefers-reduced-motion` version too. Why: timing and jank can't be judged from code.
- **Security gate before main/master:** every phase runs `/gsd-secure-phase` and `/security-audit` before its work can merge to main/master. Open threats block the merge. Why: a merge to main is the last cheap point to stop a vulnerability.
- **Executing phases:** run `/gsd-execute-phase` with `/ponytail:ponytail` active so plans are implemented with the smallest complete change. Why: less code means fewer bugs and less to review.
- **Brand design systems:** create and use a `/design:design-system` per brand. Build the base on an established UI framework (see `project-starter` `stack.md`) and theme lightly on top rather than hand-rolling components; aim for the feel of Medusa UI / Coolify UI, especially for account and admin screens. Why: consistent components keep a product coherent and save rebuild time.
- **PR review before merge:** every PR to main/master gets one Codex review (comment `@codex review` on the PR; local `codex review` may not work on this account). If Codex is unavailable or out of quota, spawn one Claude review agent on the PR instead. Fix or answer its findings before merging. Why: an independent reader catches what the author misses.
- **Changelog:** every repo keeps a `CHANGELOG.md`. Each PR that users would notice adds a line under `[Unreleased]`; each release turns it into a version (`changelog-generator` skill). Why: anyone can see what changed, and when.

## Node
- Default to the latest Node LTS. Pin `.nvmrc`, `package.json` `engines`, the Dockerfile base image and CI to it, and run local verification under it. Fall back to the previous LTS only when a dependency or the host demonstrably blocks the latest (verify with `npm view <pkg> engines.node` and a real install/build/test), and record the blocker in the project docs.

## Minimal solutions (Ponytail, with GSD)
- Ponytail runs in `full` mode for the whole project and is applied at every GSD stage, not only when writing code:
  - **Plan / discuss / spec:** apply the ladder to each requirement and task - does it need to exist, is it already in the codebase, does the stdlib or a native feature cover it, is an installed dependency enough. Cut or shrink tasks that fail; record "skipped: X, add when Y" in the plan instead of building speculative scope. The planner and plan-checker must not add abstractions, config or files the requirements don't need.
  - **Execute:** before writing code, grep for existing helpers and all callers of anything being changed; fix bugs at the root cause. Executors and sub-agents get this instruction in their prompt.
  - **Review / verify:** run `/ponytail-review` on each phase's diff and `/ponytail-audit` at milestone completion; report what to delete or simplify. Ponytail simplifies how it's built, it never trims the phase's stated requirements or acceptance criteria.
  - Non-trivial logic leaves one small runnable check behind. Never simplify away input validation, security measures, error handling that prevents data loss, or accessibility.
  - Log accepted shortcuts as `ponytail:` comments naming the ceiling and upgrade path; use `/ponytail-debt` to list them.

## Codebase map (Graphify, with GSD)
- On an existing repo, run `/graphify` first and query `graphify-out/` before broad file searches.
- **Exclude dot-files and dot-folders** from the graph: `.env*`, `.planning/`, `.git/`, `.claude/`, and other hidden config. Secrets must never be ingested, and GSD's planning state is read by GSD directly, not through the graph. Graphify honours `.gitignore`, `--exclude` patterns and a project `.graphifyignore`; put these patterns in `.graphifyignore` (and add `graphify-out/` to `.gitignore` if the graph isn't meant to be committed), then check the "skipped by ignore rules" summary after extraction to confirm nothing hidden was read.
- Rebuild the graph after a phase changes structure so GSD researchers and mappers query a current map; GSD artifacts remain the source of truth for requirements, plans and state.

## Modern web platform (all web-based projects)
- Before writing or changing HTML, CSS, browser JS or PWA code, consult `modern-web-guidance` (`npx modern-web-guidance@latest search "<task>"`, then `retrieve <id>`) and prefer the native platform feature over a library or polyfill. Check Baseline support against the project's browser targets; use lightweight fallbacks, not heavy polyfills.
- On an existing repo run `npx modern-web-guidance@latest legacy-scan .` and report the legacy patterns; modernise only what the phase touches.
- Don't use origin-trial or volatile single-engine features unless the user opts in via `.mwgrc`.
- Keep the plugin current (marketplace `googlechrome`, AutoUpdate on); re-check at each milestone.
- Run the CLI with `DISABLE_TELEMETRY=1` set (user-level env var); never turn telemetry back on without asking.

## Preferred technologies
- Default web app: Next.js + PostgreSQL + Drizzle (Prisma only if already used), Tailwind + shadcn/ui for React (Semi Design as the alternative; daisyUI for Astro), pg-boss for background jobs, Redis when a need appears, Expo for mobile. Desktop and performance-critical native code: Rust (Tauri). See `project-starter` `stack.md` "Where to use the preferred technologies".
- New code that doesn't need a JavaScript framework (services, workers, CLIs, bots, desktop): Rust first, then Bun with TypeScript, then Node with npm as a last resort. Blood only in test apps and our own dev tools until it reaches 1.0 and is audited. Don't rewrite existing projects to follow this order.
- Prefer Bun for installs and scripts in new repos (faster builds); keep Node LTS as the production runtime unless Bun is verified end to end for that project. Fall back to npm or pnpm only when something fails under Bun, and record why.

## Secrets (Infisical)
- Secrets live in the shared self-hosted Infisical, not in `.env` / `.infra` files. Run commands that need them as `infisical run --env=dev -- <cmd>`; never print, log, echo or commit secret values.
- Use the project's read-only machine identity (dev/test only). Never request or use prod secrets; production values reach the app through Coolify. Commit `.env.example` (names only).
- If a secret is missing, tell the user which variable to add in Infisical instead of creating a local `.env`.

## Security
- Before writing code for auth, sessions, passwords, file uploads, input validation or user data, read the matching OWASP cheat sheet at cheatsheetseries.owasp.org and follow it.
- Per phase: review the touched surface (auth, input handling, data access, secrets, uploads, webhooks, CORS/headers, deploy config); report findings with evidence or "no issues found in touched surface". Before a phase merges to main/master, run `/gsd-secure-phase` and `/security-audit` (see Process rules); open threats block the merge.
- Pin every GitHub Action to a full commit SHA with the version in a comment.

## Testing scope
- Per phase: keep E2E narrow - a smoke pass over the main pages plus E2E only for flows the phase touched. Unit tests for logic stay as they are.
- Run the full E2E suite at release gates (PR open/finalise, milestone completion, pre-production deploy). Use the `readiness` skill so independent checks run in parallel.
- If a phase breaks something outside its scope, add the covering E2E test then.
- E2E runs against the deployed `test.<domain>` environment, not a local dev server; unit tests run locally. If the test deploy is stale or unreachable, fix it rather than falling back to local and calling it verified.

## Copy review
- Whenever text or frontend is written or reviewed, run SlopMonster over the public-facing copy; report the score and findings; never invent facts, numbers or testimonials to satisfy the checker.

## Stack decisions
- Follow the `project-starter` stack defaults unless overridden here. Record overrides and justified exceptions below:
  - (none yet)

## Model allocation (Claude GSD)
- Opus runs the main chat, orchestration, planning and discussion. Sonnet executes plans and does research and code review. Haiku verifies (`gsd-verifier` and similar checkers). Set once in `~/.gsd/defaults.json` (`models`, `model_overrides`); pass the model explicitly when spawning other sub-agents. Why: planning mistakes are the costliest, execution is the bulk of the tokens, and verification is a bounded check. If Haiku passes work it should have failed, move verification to Sonnet for that project.
- Escalate beyond this only for material uncertainty, conflicting evidence, complex security judgment or a repeatedly failing check - not for access or infrastructure failures.

## Goal-driven phases (GSD)
- Run each GSD phase under Claude Code's `/goal` with one checkable end state plus the check, for example "all plan tasks done, tests exit 0, build exits 0, git status clean, VERIFICATION.md says passed". Do the checks yourself with the shell, Playwright and the test environment. The human signs in to systems and creates test keys you lack; production secrets are never requested or used (they reach the app through Coolify), and production steps stop for a human. Why: it removes per-turn check-ins without removing the checks.
