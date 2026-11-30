# CLAUDE.md template

Add the sections that apply; skip the rest. Keep it short - run `claude-md-cleanup` afterwards. Each block is a preference of the author; adjust to the user's stated ones.

## Editing discipline
- Before editing any file, read it first. Before modifying a function, grep for all callers. Research before you edit.
- Do not read or search `node_modules`, `.git`, `dist`, `__pycache__` unless asked.

## Verification
- Before asking a human to verify behaviour that a browser tool (Playwright, Chrome DevTools MCP) can observe, drive the tool first and check whether the problem is reproducible. Escalate to a human only for things automation can't cover (physical device, third-party auth flow, subjective taste).

## Process rules (fewer manual checks)
These also apply to GSD sub-agents; pass them along when spawning planners, executors and reviewers.
- **Logged-in checks:** when a review needs a signed-in session, open the page in the browser pane and ask the user to sign in there, then test it yourself (or use Playwright with a saved login state). Don't hand the check back to the user.
- **UI reviews:** always run `/hallmark` first and loop fix → re-review until it reports no open issues (if the same finding survives 3 rounds, stop and ask the user). Then run `/design:design-critique` and fix what it raises.
- **Design rules:** follow `ux-details-builder`'s `references/design-rules.md` when designing or building UI, and check it in every UI review (spacing and grouping, one typeface and few sizes, 60-30-10 colour, separate light/dark palettes, one highlighted option, Hick/Fitts/Jakob/Miller, bottom-nav checks, form rules, human copy). Walk every row of the ID'd table; report failures as `ID | where | fix`.
- **Responsive check in every UI review:** drive the browser pane or Playwright at each size and fix what breaks (layout, overflow, tap targets, text size): phone ~390×844 (iPhone) and ~360×780 / ~412×915 (Samsung Galaxy); tablet/laptop ~820×1180 (iPad), 1280×720 and 1920×1080; desktop 2560×1440 and ultrawide 3440×1440. Screenshot each size as evidence.
- **Light and dark mode on every site:** follow `prefers-color-scheme` with a manual toggle that persists; both themes pass contrast checks and are covered by the responsive check.
- **Loading states:** anything that can take noticeable time gets a skeleton or animated placeholder matching the final layout (no layout shift), never a blank area or bare spinner.
- **App-like mobile UI:** on phones, navigation should feel like a native app: thumb-reachable primary actions, bottom nav or clear menu, large tap targets, safe-area insets, no hover-only controls.
- **PWA:** every site ships as an installable PWA (manifest, icons, service worker, offline fallback). A product with a public site and an admin/staff dashboard ships **two separate PWAs**: one for customers/visitors and one for staff/admin, each with its own manifest, name, icon, `start_url` and scope so they install as separate apps.
- **Release performance gate:** on every release, run PageSpeed Insights / Lighthouse (`/pagespeed-insights`, `/core-web-vitals`, or the Lighthouse tool for pre-launch or password-gated pages; mobile and desktop) against the deployed site, fix regressions and failing Core Web Vitals, and report the scores before merging to main/master.
- **Liveliness:** use `/animejs`, `/animated-component-libraries` and `/userinterface-wiki` where motion or polish would help, respecting `prefers-reduced-motion`.
- **Review animations visually, not just in code:** when reviewing animations or motion you built, record the page (Playwright `recordVideo` or a browser screencast) while triggering the animation, split the recording into frames (e.g. `ffmpeg -i rec.webm -vf fps=15 frames/%04d.png`), and look at the key frames to judge timing, easing, jank, layout shift and the end state. Do this at a phone and a desktop size, and check the `prefers-reduced-motion` version too.
- **Security gate before main/master:** every phase runs `/gsd-secure-phase` and `/security-audit` before its work can merge to main/master. Open threats block the merge.
- **Executing phases:** run `/gsd-execute-phase` with `/ponytail:ponytail` active so plans get the smallest complete change.
- **Brand design systems:** create and use a `/design:design-system` per brand. Build the base on an established UI framework and theme lightly on top rather than hand-rolling components; aim for the feel of Medusa UI / Coolify UI, especially for account and admin screens.
- **PR review before merge:** every PR to main/master gets a Codex review (comment `@codex review` on the PR). If Codex is unavailable or out of quota, spawn a Claude review agent on the PR instead. Fix or answer its findings before merging.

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
- Default web app: Next.js + PostgreSQL + Drizzle (Prisma only if already used), Tailwind + shadcn/ui, Redis only when a need appears, Expo for mobile. Desktop and performance-critical native code: Rust (Tauri). See `project-starter` `stack.md` "Where to use the preferred technologies".
- Prefer Bun for installs, scripts and tests; keep Node LTS as the production runtime unless Bun is verified end to end for that project.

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
- Run the full E2E suite at release gates (PR open/finalise, milestone completion, pre-production deploy).
- If a phase breaks something outside its scope, add the covering E2E test then.
- E2E runs against the deployed `test.<domain>` environment, not a local dev server; unit tests run locally. If the test deploy is stale or unreachable, fix it rather than falling back to local and calling it verified.

## Copy review
- Whenever text or frontend is written or reviewed, run SlopMonster over the public-facing copy; report the score and findings; never invent facts, numbers or testimonials to satisfy the checker.

## Stack decisions
- Follow the `project-starter` stack defaults unless overridden here. Record overrides and justified exceptions below:
  - (none yet)

## Model allocation (optional, Claude GSD)
- Routine planning, research, implementation, docs: the mid-tier model. Bounded mapping/classification: the small model. Escalate to the top-tier model only for material uncertainty, significant architecture tradeoffs, conflicting evidence, complex security judgment, or a repeatedly failing check - not for access or infrastructure failures. Return to the mid-tier model once the decision is made. Pass the model explicitly when spawning sub-agents.
