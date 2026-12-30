# Claude toolbelt

The author's working setup, grouped so a newcomer can start with the core and add the rest on demand. Check what is already installed before suggesting anything (look at the user's `~/.claude/settings.json` `enabledPlugins`, `claude mcp list`, and `~/.claude/skills`). Install commands are in the Claude Code CLI: `/plugin marketplace add <owner/repo>` then `/plugin install <plugin>@<marketplace>`.

## Core plugins

Each of these is switched on globally. Everything else stays off until a project needs it.

| Plugin | Marketplace (repo) | Why |
| --- | --- | --- |
| superpowers | claude-plugins-official (`anthropics/claude-plugins-official`) | Process skills: brainstorming, plans, TDD, debugging, verification |
| context7 | claude-plugins-official | Current library docs instead of stale memory |
| security-guidance | claude-plugins-official | Security reminders while editing |
| frontend-design | claude-plugins-official | Distinctive, non-generic UI |
| playwright | claude-plugins-official | Browser automation and E2E |
| chrome-devtools-mcp | claude-plugins-official | Console, network, performance from a real browser |
| claude-code-setup | claude-plugins-official | Recommends automations for a codebase |
| ponytail | `DietrichGebert/ponytail` | Keeps solutions minimal; audits over-engineering |
| modern-web-guidance | `GoogleChrome/modern-web-guidance` (marketplace `googlechrome`) | **Required for every web-based project.** Current web-platform guidance, Baseline browser-support data and a legacy-pattern scanner, so agents stop writing outdated JS/CSS/HTML |

### modern-web-guidance (required for web projects)

- Install: `/plugin marketplace add GoogleChrome/modern-web-guidance`, `/plugin install modern-web-guidance@googlechrome`, then run `/plugin`, select the GoogleChrome marketplace and **enable AutoUpdate**, then `/reload-plugins`. Alternatives: `npx modern-web-guidance@latest install` or `npx skills add GoogleChrome/modern-web-guidance`.
- **Use the `googlechrome` marketplace, not `claude-plugins-official`**: the official marketplace stopped updating third-party plugins in Oct 2026 and strands installs on an old version. If it's installed from there, uninstall it and reinstall from `googlechrome`.
- Keep it current: AutoUpdate for the plugin; `npx modern-web-guidance@latest update` for a CLI install. Re-check it at each milestone, since the guides change often.
- Use: `npx modern-web-guidance@latest search "<task>"` then `retrieve <id>` before writing web-platform code; `npx modern-web-guidance@latest legacy-scan .` to find legacy patterns in an existing repo.
- Experimental features stay gated: origin-trial and single-engine "volatile" guides unlock only via `.mwgrc` (`allowOriginTrials`, `allowVolatileFeatures`) and only with the user's say-so.
- Telemetry: Google collects anonymous usage and search queries, so **set `DISABLE_TELEMETRY=1` by default** (user-level environment variable on Windows, or `export DISABLE_TELEMETRY=1` in the shell profile; restart Claude Code afterwards) and tell the user. Only leave it on if they ask. Apache-2.0. Needs Node 22+.

## Situational plugins

Keep these off in `~/.claude/settings.json` and turn them on in the `.claude/settings.json` of projects that need them. Every enabled skill competes for one description budget (1% of the context window by default); once it is full, Claude sees only the names of the least-used skills and stops picking them.

| Plugin | Use when |
| --- | --- |
| skill-creator | Building or testing a skill |
| github | Only where the `gh` CLI isn't available; `gh` does the same with nothing extra loaded |
| feature-dev, code-review | Projects not using GSD, which has its own planner, reviewer and verifier agents |
| stripe | Payments/billing work |
| medusa-dev (`medusajs/medusa-agent-skills`, marketplace `medusa`) | Medusa projects: backend modules, workflows, admin UI, storefront, plus a docs MCP. Add `ecommerce-storefront` for storefront work. Install: `/plugin marketplace add medusajs/medusa-agent-skills`, `/plugin install medusa-dev@medusa` |
| liquid-skills | Shopify Liquid themes |
| icons (`FortAwesome/fontawesome-agent-tools`) | Font Awesome icon workflow |
| feima-design (`feimacode/open-design-agent-kit`; formerly open-design, which is now an empty stub) | Design artifacts, critique, decks |
| solidcraft-studio (`shadowtor/solidcraft-studio`) | CAD/3D-print design work |
| engineering-skills, engineering-advanced-skills, marketing-skills | Broad engineering and marketing skill packs |
| cloudflare (`cloudflare/skills`) | Cloudflare Workers/product work (off by default; enable per project) |
| discord | Discord channel integration |
| video-shotcraft (`Vincentwei1021/video-shotcraft`, Apache-2.0) | Product promos and ads at release: captures real pages, storyboards from shot recipes, animates in Remotion, beat-syncs and renders an editable MP4. Uses your real screenshots and copy, so don't invent features or claims |
| opengame (`nexu-io/opengame`) | Game projects (Unreal, Unity, Godot, web/Three.js): templates, game-craft handbooks, playtesting and QA. Use your own API keys; ignore its paid-gateway promos. Reference repos to point it at for game work: Jolt Physics (`jrouwe/JoltPhysics`), Terrain3D (`TokisanGames/Terrain3D`, Godot 4, MIT), Effekseer (`effekseer/Effekseer`, MIT, particles), Voxel Tools (Godot voxel terrain) and Recast Navigation (pathfinding and crowds); the video's other five (textures, character animation, faster 3D models, procedural terrain, custom engine) were not named on screen; Mixel Desktop (`mixel-games/mixel-desktop`) lets an agent launch and playtest a game preview. Check each licence |
| mobile-agent-testers (`pierridotite/mobile-agent-testers`, MIT) | Before handing a mobile app (Expo/React Native, Flutter, native, Capacitor) to real testers: parallel Claude agents on iOS simulators and Android emulators on GitHub Actions, playing personas (small phone, large text, RTL, other languages) and filing bug reports with screenshots. Free runners need a public repo (create the tester repo from its template); model cost is roughly $0.15-0.55 per phone |
| bla (`qybaihe/bla`, MIT, npm `bla-agents`) | Only for apps you distribute as files (Electron/Tauri bundles, mobile apps, packaged CLIs), to slow AI-assisted reverse engineering of release builds: `npx -y bla-agents@3.9.0 harden . --dry-run` first. It adds friction, not secrecy: real secrets stay on the server. Pointless for normal websites, whose JS is public anyway. Needs Node 22.23.4+ or 24+; test the hardened build before shipping |
| quantum-safe (`DrCintas/quantum-safe`, MIT) | Projects with long-lived confidential data, auth, TLS or signing: run its read-only scanner to inventory RSA/EC/DH use and weak crypto, then decide on hybrid post-quantum migration (ML-KEM, ML-DSA). Young repo (few commits): review the skill before installing and have a cryptographer check any real migration; install by reference with `/plugin marketplace add DrCintas/quantum-safe` |
| MotionSites (`Motionsites-AI/claude-skill`, MIT) | Marketing or portfolio sites that want cinematic motion. The free skill ships a small set of example designs and hero videos (the full 700+ library is paid), so treat it as inspiration. Video heroes hurt LCP: they must still pass the release Lighthouse gate, `prefers-reduced-motion` and the design rules |
| ARTEX (`BaaRai/ARTEX`, AGPL-3.0) | Self-hosted autonomous penetration testing with evidence for each finding. **Only against your own apps on `test.<domain>` with explicit scope rules and approval gates on**; never against production or third-party hosts. Run it as a separate service (Coolify), don't vendor it (AGPL). Complements `security-holes-audit` at release gates |

## Standalone skills

| Skill | Source | Purpose |
| --- | --- | --- |
| GSD (get-shit-done / gsd-core) | github.com/open-gsd/gsd-core | Spec-driven planning, phases, execution, review, verification |
| SlopMonster | github.com/ItsssssJack/SlopMonster | Remove AI writing tells from public copy |
| Hallmark | github.com/nutlope/hallmark | Anti-AI-slop design review |
| Graphify | github.com/Graphify-Labs/graphify (Apache-2.0, `/graphify`) | Turn a codebase, docs, schemas and PDFs into a queryable knowledge graph with local AST parsing; run it first when onboarding an existing repo |
| security-audit | local skill | Full multi-phase security audit (heavy; offered at release gates) |
| project-stack | private local skill | Your own server addresses and shared services; stack choices come from `project-starter` |
| open-source-standards | based on opensource.guide | Community files, licensing, security settings for public repos |
| This repo's skills | `app-legal-risk-audit`, `security-holes-audit`, `ux-details-builder`, `design-taste`, `claude-md-cleanup`, `readiness`, `git-pushing`, `changelog-generator`, `project-starter` | Audits, builders, release checks, commits and changelogs |

### Keep the skill list short

Only a limited amount of skill description text reaches Claude. When too many skills are installed, some appear by name only and are rarely picked. Every few months, count which skills were actually invoked and move the unused ones out of `~/.claude/skills`, or into the projects that need them. Candidates are single-library skills (3D engines, scroll and animation libraries) and duplicates of a plugin that is already on.

## Reviewed skill packs, candidates and instruction hygiene

The long vetting table (what we reviewed, licences, verdicts), the list of unvetted candidates and the Anthropic instruction-hygiene audit live in `reviewed-packs.md`. Search it by name before adding or re-vetting a tool; add new rows there.

## MCP servers

| Server | Purpose | Notes |
| --- | --- | --- |
| context7 | Library docs | Core |
| chrome-devtools | Browser inspection | `claude mcp add chrome-devtools --scope user npx chrome-devtools-mcp@latest` |
| playwright | Browser automation | Via plugin |
| idea-reality (`mnemox-ai/idea-reality-mcp`, MIT) | Pre-build reality check: scans GitHub, HN, npm, PyPI and Product Hunt for existing competitors | `claude mcp add idea-reality -- uvx idea-reality-mcp`. Run it when starting a new project to test usefulness and find an underserved niche before planning |
| coolify | Operate a self-hosted Coolify (deploys, logs, env vars) | Needs the user's Coolify URL and token; keep tokens out of the repo |
| cloudflare-api | DNS, tunnels, Access and Turnstile through the Cloudflare API | Connector on claude.ai. Check which account and permissions it has |
| netdata | Infra metrics and alerts | Optional, for self-hosted infra |
| blender | 3D modelling via Blender | Optional, for 3D projects |

Never commit MCP tokens; use user-scope config or environment variables.

## GSD workflow settings worth copying

Spec-driven development with research, plan-check, verifier and code-review steps on, `auto_advance` off, `commit_docs` on, parallelization on. Per-agent model overrides are optional (see the model-allocation section in `claude-md-template.md`). Phase 1 of a new web project = infrastructure + coming-soon page; feature phases target the `test` branch.

## Everything here is a starting point

The user will add and adjust over time. When they name a new tool or preference, add a row to the right table above (and a line to `stack.md` or `dev-tooling.md` if it affects project setup) rather than creating a new file.
