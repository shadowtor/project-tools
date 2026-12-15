# Claude toolbelt

The author's working setup, grouped so a newcomer can start with the core and add the rest on demand. Check what is already installed before suggesting anything (look at the user's `~/.claude/settings.json` `enabledPlugins`, `claude mcp list`, and `~/.claude/skills`). Install commands are in the Claude Code CLI: `/plugin marketplace add <owner/repo>` then `/plugin install <plugin>@<marketplace>`.

## Core plugins

| Plugin | Marketplace (repo) | Why |
| --- | --- | --- |
| superpowers | claude-plugins-official (`anthropics/claude-plugins-official`) | Process skills: brainstorming, plans, TDD, debugging, verification |
| skill-creator | claude-plugins-official | Build and share skills like the ones in this repo |
| context7 | claude-plugins-official | Current library docs instead of stale memory |
| github | claude-plugins-official | PRs, issues, repo operations |
| feature-dev | claude-plugins-official | Explorer/architect/reviewer agents for features |
| code-review | claude-plugins-official | Review a diff or PR |
| security-guidance | claude-plugins-official | Security reminders while editing |
| frontend-design | claude-plugins-official | Distinctive, non-generic UI |
| playwright | claude-plugins-official | Browser automation and E2E |
| chrome-devtools-mcp | claude-plugins-official | Console, network, performance from a real browser |
| claude-code-setup | claude-plugins-official | Recommends automations for a codebase |
| everything-claude-code | `affaan-m/everything-claude-code` | Large library of language reviewers, build resolvers, patterns |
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

| Plugin | Use when |
| --- | --- |
| stripe | Payments/billing work |
| medusa-dev (`medusajs/medusa-agent-skills`, marketplace `medusa`) | Medusa projects: backend modules, workflows, admin UI, storefront, plus a docs MCP. Add `ecommerce-storefront` for storefront work. Install: `/plugin marketplace add medusajs/medusa-agent-skills`, `/plugin install medusa-dev@medusa` |
| liquid-skills | Shopify Liquid themes |
| icons (`FortAwesome/fontawesome-agent-tools`) | Font Awesome icon workflow |
| open-design (`feimacode/open-design-agent-kit`) | Design artifacts, critique, decks |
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
| project-stack | superseded by `project-starter` | Stack defaults |
| open-source-standards | based on opensource.guide | Community files, licensing, security settings for public repos |
| This repo's skills | `app-legal-risk-audit`, `security-holes-audit`, `ux-details-builder`, `claude-md-cleanup`, `project-starter` | Audits and builders |

## Reviewed skill packs

Reviewed 2026-11-13. Install with `npx skills add <owner/repo>` (or the pack's own command) and pick the skills listed; don't vendor them into this repo, so they stay current upstream. Check the licence before copying any pack's files.

| Pack | Verdict | Take these | Fits |
| --- | --- | --- | --- |
| supabase/agent-skills -> `supabase-postgres-best-practices` | **Add** (works on any Postgres, not just Supabase) | the one skill | Every PostgreSQL + Drizzle project: schema, indexes, RLS, query design |
| addyosmani/web-quality-skills | **Add the 2 missing**, rest already installed | `performance`, `seo` (already have `accessibility`, `best-practices`, `core-web-vitals`, `web-quality-audit`) | Website launch gate and `test.<domain>` audits |
| SNLabat/SEO-GEO-AEO-Skill | **Add (optional)**; repo has no licence, so install by reference only | `SKILL.md` audit | SEO plus AI-search (GEO/AEO) audit at launch; complements `seo` above |
| playwright.dev/agent-cli/skills | **Add** | `playwright-cli install --skills` (-g for global) | Test generation and healing, tracing, request mocking, storage state; complements the Playwright plugin for the per-phase smoke E2E |
| vercel-labs/agent-skills | **Add selectively** | `composition-patterns` (React/shadcn component APIs), `react-native-skills` (Expo), `react-view-transitions` (pairs with UX detail 9); already have `react-best-practices`, `web-design-guidelines` | Next.js and Expo projects. Skip `deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-optimize` (stack deploys via GitHub Actions, GHCR and Coolify, not Vercel) and `writing-guidelines` (SlopMonster covers copy) |
| emilkowalski/skills | **Add selectively** (optional polish layer) | `emil-design-eng`, `animate`, `animation-performance`, `gestures`, `apple-design`, `break-ui`, `review-animations`, `learn-taste` | Frontend polish. Overlaps `make-interfaces-feel-better` and `userinterface-wiki`; `gestures` and `apple-design` back `ux-details-builder` items 10-11. Pick one primary motion advisor per project |
| shadowtor/BrandDesign (`brand-studio`) | **Already have** | whole skill | Branding step for new projects: logo, palette, favicons, social, guidelines PDF |
| GoogleChrome/modern-web-guidance | **Required for web projects** (Apache-2.0, Chrome/Edge/Firefox/MDN-stewarded) | `modern-web-guidance` skill pack (optionally `chrome-extensions` for extension work) | Every site, web app, Electron/Tauri webview and PWA; see the section above and `claude-md-template.md` |
| medusajs/medusa-agent-skills | **Add for Medusa projects only** (official; repo has no licence file, so install by reference, don't vendor; states it collects no data) | `medusa-dev`, optionally `ecommerce-storefront`. Skip `medusa-cloud` (we self-host on Coolify) and `learn-medusa` (tutorial) | Medusa backend, admin and storefront work |
| medusajs/medusa-community-skills | **Reference only** - a curated list of third-party skills; its own README says to review each skill before installing | none by default; if needed, review the `codee-medusa-*` backend/testing skills first | Medusa projects needing extra conventions |
| coreyhaines31/marketingskills | **Add selectively** (MIT, 53 skills; `npx skills add coreyhaines31/marketingskills`) | `copywriting`, `copy-editing`, `cro`, `seo-audit`, `ai-seo`, `schema`, `analytics`, `launch`, `pricing`, `onboarding`, `signup`, `product-marketing`; the rest on demand | Marketing and launch work for public sites; run SlopMonster over anything they write |
| elayadesign/ai-design-skills | **Add selectively** (MIT; `npx skills add elayadesign/ai-design-skills`) | `landing-page-design` (landing pages), `figma-designer` (only if Figma is in use) | Landing-page design; subordinate to `design-rules.md` and Hallmark, which win on conflict |
| cathrynlavery/diagram-design (diagramdesign.dev) | **Add** (MIT; `npx skills add cathrynlavery/diagram-design`) | the skill: 54 diagram types as single HTML+SVG files, brand-matched, redraws Mermaid/draw.io/Excalidraw | Architecture and flow diagrams in docs, READMEs and case studies |
| DietrichGebert/ponytail | **Core** (already in plugins) | `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt` | Written into the project's CLAUDE.md so it is applied at every GSD stage (plan, execute, review) - see `claude-md-template.md` |
| Graphify-Labs/graphify | **Already have; keep** | `/graphify` | Onboarding existing repos. Must coexist with GSD: exclude dot-files/folders (`.env*`, `.planning/`, `.git/`, `.claude/`) via `.graphifyignore` - see `claude-md-template.md` |
| collectivebrain.de `design-design-critique`, `design-research-synthesis` | **Skip** - same Anthropic originals as the `design` plugin's `design-critique` and `research-synthesis` | none | Already covered |
| collectivebrain.de `github-actions-sparen` | **Skip as install** - the minutes/billing guidance is already in `stack.md` hosting rules and the local `github-workflows` skill; revisit if a deploy is blocked by a spending limit | none | Reference only |
| pbakaus/impeccable (impeccable.style) | **Add after a trial** | `npx skills add pbakaus/impeccable`, then `/impeccable init`; 62 AI-slop design checks, critique/audit/polish commands, reads `DESIGN.md` and `PRODUCT.md` | Apache-2.0, ~125k stars (as shown on GitHub, 2026-12-10). Overlaps Hallmark and `unslop-ui`; run it against one real page and keep it only if it finds things they miss. Don't turn on `hooks` without checking what they run |
| Leonxlnx/taste-skill (tasteskill.dev) | **Trial; likely overlaps `design-taste-frontend`** | `npx skills add Leonxlnx/taste-skill`; page systems, palettes, bundled photos, then a browser check at desktop/tablet/phone widths | MIT, ~128k stars, needs Node 22+ and a Chromium browser. Compare with the installed `design-taste-frontend` before adding |
| transitions.dev | **Reference; trial the scanner** | Library of 48+ UI transitions (some Pro only); `npx transitions-agent` scores motion 0-100 locally and proposes diffs; a GitHub Action can gate merges | Licence not stated on the site, so check per component before copying. Adds a second motion advisor, so pick one primary per project |
| nextlevelbuilder/ui-ux-pro-max-skill | **Trial; likely overlaps** | Styles, palettes and font pairings as a skill | MIT, ~162k stars (GitHub, 2026-12-10). Compare with `design-taste-frontend` and `ux-details-builder` before adding |
| meta/astryx | **Reference for admin/app UI** | Meta's design system, offered as a Claude Code plugin | MIT, ~36k stars. Check what the plugin installs; do not stack it on top of the per-brand design system, use it to inform one |
| lucasmarkes/hairline | **Optional polish** | Isometric line figures that react to the pointer; React or plain JS | ~4.7k stars, licence not checked. Honour `prefers-reduced-motion`; no hover-only meaning on touch |
| 21st-dev/magic-mcp (21st.dev) | **Reference** | Searchable UI component library via MCP | ISC, ~6.9k stars. Components are third-party; check each licence; overlaps shadcn/Magic UI |
| magicuidesign/magicui | **Reference** | Copy-paste animated React components | MIT, ~24k stars. Pairs with shadcn; one animation system per project |
| GLips/Figma-Context-MCP | **Add when a project has Figma files** | Lets the agent read Figma layout data | MIT, ~16k stars. Needs a Figma token: keep it in Infisical |
| siddharthvaddem/openscreen | **Add for demo videos** | Screen recorder that outputs polished demos, no watermark | MIT, ~40k stars, desktop app |
| Vincentwei1021/anything2explainer | **Trial** | Topic in, narrated explainer video out (Claude Code/Codex skill) | ~4k stars, licence listed as "other": read it before commercial use |
| storytold/effectcraft | **Trial** | Open-source motion graphics and compositing tool in Rust | Apache-2.0, ~9.7k stars |
| lemomo-ai/lemo-opuscar | **Reference** | 99 film styles as code for Claude Code | ~28k stars, licence "other": read it before use |
| alchaincyf/huashu-motion, huashu-art-motion, huashu-design | **Reference** | Launch films, 35 art motion styles, deliverable designs | MIT; docs are partly Chinese. Overlap with the MotionSites and Hallmark rows |
| google-labs-code/design.md (DESIGN.md spec) | **Adopt the format** | A `DESIGN.md` file that records a project's design tokens and rules for agents | Apache-2.0, ~30k stars. Fits the per-brand design system; Impeccable also reads it. `bergside/design-md-chrome` (MIT) extracts one from a live site |
| google-research/harness2 (Harness²) | **Watch; experiment only** | Has an agent rewrite its own harness (instructions, tools, memory) per task; works with Claude Code and Codex executors | Apache-2.0, ~28k stars, paper arXiv 2610.14224. Gains (up to 11.8 points) are the authors' own benchmarks, it costs 4-20 full agent runs per task, and with no answer key it once chose a 55% output over a 95% one. Not for production projects; try on a throwaway repo and review every harness edit it makes |
| ibelick/ui-skills | **Trial** | Skills focused on UI design only | MIT, ~12k stars. Overlaps `emilkowalski/skills` and `make-interfaces-feel-better`; pick one primary UI-polish advisor |
| heydamir/unslop | **Compare against `unslop-ui`** | Turns vibecoded, AI-looking UI into a designed interface; probably the "Unslop" from the earlier video | CC-BY-4.0 (attribution required), ~29k stars. Adopt only if it beats the installed `unslop-ui` and Hallmark |
| StewdioAI/stewdio-skills | **Optional** | Motion graphics skills inside Claude | ~410 stars, licence not checked; young repo, review before install |
| Phosphor Icons (`phosphor-icons/core`) | **Alternative icon set only** | Free consistent system icons | MIT. Iconoir stays the default; one set per project |
| Mobbin | **Reference (paid)** | Real-world app design patterns and flows | Commercial service; ask before subscribing. yum.design and recent.design cover similar ground free |
| HKUDS/Game-Anything | **Low priority** | Turns any topic into a playable learning game | MIT, ~5.8k stars (young). Only for education or onboarding-game projects |
| 666ghj/MiroFish | **Caution: AGPL** | Thousands of AI agents with personas react to a product idea (market-test simulation) | AGPL-3.0, ~88k stars. Never embed in a client project; run it as a separate local tool at most, and treat its "would they buy" results as unvalidated |
| Z4YT0N/awwwards-skill | **Skip** | `/awwwards` command with 14 sub-commands (mix, scan, steal, create, review, palette) plus anti-AI-slop and Arabic-typography rules | 16 stars, no licence, last push 2026-10-01. It needs a separate 257-repo collection of cloned award-winning sites at `E:\awwwards-sites\` (not in the repo), and its "steal" command transplants other people's interactions and assets: copyright risk. Take the idea (score a design against a rubric), not the tool |
| google/artemis | **Situational: Android/mobile testing** | Drives an Android phone or emulator from plain-language instructions (reads the screen, taps, swipes, types); Flash mode for quick tasks, Pro mode adds planning and a final review | Apache-2.0, ~19k stars. The model sees the whole screen, so use an emulator or spare phone only, never a device with real accounts or secrets. Could cover mobile checks for PWAs and Expo apps that Playwright can't; not installed or tried |
| microsoft/clarity-mcp-server | **Optional, with Clarity** | MCP server that lets the agent query Clarity insights | MIT, ~150 stars (young). Needs a Clarity API token: keep it in Infisical; the export API is rate-limited |
| greensock/gsap-skills | **Add for GSAP projects** | Official GSAP skills (core API, timelines, ScrollTrigger, plugins, React/Vue/Svelte) for Claude, Cursor, Copilot | MIT, ~20k stars, from GreenSock. GSAP and all its plugins are now free including commercial use. Sits beside our `gsap-scrolltrigger` skill; prefer the official one when they conflict |
| microsoft/playwright-cli | **Add; prefer over Playwright MCP for long sessions** | Playwright as a CLI with skills: token-efficient browser automation for coding agents, no large tool schemas in context | Apache-2.0, ~16k stars. Good fit for the browser-test-before-UAT rule; keep the MCP for short interactive checks |
| Manavarya09/design-extract (designlang) | **Trial** | Reads any live website and extracts its design language (tokens, type, colours) into a `DESIGN.md`-style file | MIT, ~5.3k stars, npm package. Use to study a reference or audit our own site, not to clone someone else's design |
| DavidHDev/react-bits | **Reference; check licence first** | 215+ animated React components and backgrounds, with an MCP | ~54k stars; licence is MIT plus Commons Clause, which bars selling the software itself. Fine for using components inside a client site, not for reselling them as a kit. Keep to one animation system per project |
| ui-layouts/uilayouts, educlopez/smoothui | Reference | Copy-paste animated React/Tailwind/Motion components (uilayouts MIT, ~3.9k stars; smoothui MIT, ~1.1k) | Both active. Component sources only: pick one component system per project (Semi first, see `stack.md`), borrow single components, keep one animation library |
| DavidHDev/canvas-ui | Reference | Real HTML with WebGL effects over it | ~5.9k stars; MIT plus Commons Clause (same as react-bits, fine inside a client site, not for resale). WebGL rules apply: lazy-load, static fallback, LCP budget, reduced-motion off switch |
| iart-ai/motion-skills, nateherkai/scroll-craft, cth9191/animate | Trial one per need | Agent skills: motion graphics and video (56 skills, MIT, ~3.1k stars); scroll-driven immersive sites (MIT, ~6.4k, last push Sep 2026); procedural animation beat-mapped to music (MIT, ~3k, last push Oct 2026) | Overlap with `/animejs`, `/gsap-scrolltrigger` and `/userinterface-wiki`; don't install all. scroll-craft fits marketing pages only and must respect reduced motion and mobile performance. Not installed or tried |
| MengTo/threeui, guillermolg00/morphicons, megh-bari/pattern-craft | Reference | Interactive Three.js components with source (MIT, ~7.8k stars); icon-to-icon morphing with spring physics (MIT, ~3.3k); copy-paste background patterns and gradients (MIT, ~3.1k) | Check bundle size and reduced motion before using |
| viettranx/3dviz-pro-max, HaD0Yun/CozyClay | Watch | Idea to Three.js/Blender scene (MIT, ~1.8k); browser block scenes, posing and camera planning (**AGPL-3.0**, ~1.9k) | CozyClay's AGPL means any hosted modified version must publish its source: use as a personal tool only, don't embed. Blender work already goes through the Blender MCP |
| superdesigndev/superdesign | Skip for now | Open-source product design agent (~7.7k stars) | Licence is mostly AGPL-3.0 with some files under a separate commercial licence; last push Jun 2026. We already have Paper, Subframe and Hallmark |
| ParthJadhav/app-store-screenshots | Trial | App Store screenshots end to end with AI (MIT, ~8.3k stars, active) | Useful for Expo apps at release. Check store screenshot size rules and that no real user data appears |
| bernaferrari/FigmaToCode | Reference | Figma to HTML, Tailwind, Flutter or SwiftUI (~5.3k stars, active) | GPL-3.0: use the plugin as a tool, don't copy its code into products. Output still needs the design-rules pass |
| Fonts: Maple Mono (OFL-1.1, ~30k stars), Mona Sans (OFL-1.1, GitHub's, ~4.2k), Departure Mono (MIT, ~3.7k) | Reference | Rounded code font with ligatures; variable sans; pixel mono | All free for commercial use. Self-host and subset, `font-display: swap`; Maple Mono for code blocks, Mona Sans a candidate body/heading face, Departure Mono for accents only (low legibility at small sizes) |
| Colour and assets: rvanwijnen/spectral.js (MIT, ~1.3k, last push Jan 2026), kepano/flexoki (MIT, ~3.9k), microsoft/fluentui-emoji (MIT, ~10k) | Reference | Paint-like colour mixing for gradients; inky light/dark palette for prose and code; 3D emoji set | Spectral.js is quiet, so check it works on current builds. Flexoki is a ready light and dark pair for docs and code themes. Fluent Emoji: prefer SVG/3D PNG sized to need |
| Paper (paper.design) | **Reference; trial the MCP** | Design canvas built on web standards (exports HTML/CSS); Paper Desktop connects agents (Claude, Codex, Cursor) through MCP, with a remote MCP added Nov 2026, and agents can work inside the canvas on editable layers | Commercial, pricing not shown on its site; Series A funded. Ask before paying. Compare with Subframe and the Figma MCP before picking one design-canvas tool |
| Anthropic official plugins (`claude-plugins-official`, `/plugin`) | **Check what's already installed** | A video counts 94 official plugins and skills (55 for Claude Code, 20 for jobs like sales and legal, 19 for Word/PDF/PowerPoint) | Not verified at source. We already use several (`claude-code-setup`, `feature-dev`, `code-review`); browse the list before adding third-party equivalents |
| shinyobjectz/raea (raea.io) | **Watch, don't adopt** | GPU video renderer for React/TypeScript scenes with no browser; claims 7.2 s vs 25 s (Remotion) on its own 6-scene benchmark; installs Claude Code skills | Licence is FSL (turns Apache-2.0 two years after each release), not open source today. Canary build changing daily, Windows least tested, benchmark is the author's own. Revisit when stable; Remotion/HyperFrames stay the defaults |
| danielgatis/rembg, xinntao/Real-ESRGAN | **Utility** | Background removal; image upscaling | MIT and BSD-3-Clause. Local tools for asset prep |
| DioxusLabs/dioxus (Rust vibe-coding stack: Dioxus, axum_session_auth, Turso, Bacon) | **Reference only** | One Rust codebase for web, desktop, mobile and server | Apache-2.0, ~40k stars. Matches the "Rust only for desktop or measured hotspots" rule in the Bun/Rust notes; not a default |

Already covered by what we have: `frontend-design`, Hallmark, `unslop-ui`, Blender MCP, MotionSites, and Anthropic's `claude-code-setup` plugin (installed). Not found at source, so left out: "Unslop" (the video's nine-step version), Google's `enhance-prompt` and `extract-design-md` skills, and the Gemini Frontend Design skill (names only; ask the creator or search Google's repos before adding).

## Candidates seen, not yet vetted

Spotted in short-form videos on 2026-12-10; names and star counts are as shown on screen, none checked at source. Vet (licence, maintainer, what it reads and writes, install source) before adding any of them to the tables above.

| Candidate | What it claims | Fit |
| --- | --- | --- |
| mukul975/Privacy-Data-Protection-Skills (`/plugin marketplace add mukul975/Privacy-Data-Protection-Skills`) | Privacy and data-protection checks for apps | Compare against `app-legal-risk-audit` before adding; the video's five checks (privacy policy linked at sign-up, no tracking before consent, row-level security on user tables, age gate under 13, clear subscription price and cancel) are already covered by our legal audit and the consent rules |
| `/i-have-adhd` (`ayghri/i-have-adhd`) | Answer-first replies: lead with the next action, numbered steps, lists capped at 5. MIT, ~66k stars (checked 2026-12-10) | Matches the concise-output preference but the output style already does this; its `hooks` and `scripts` folders are undocumented, so read them before installing |
| `/prompt-master` | Writes prompts for other AI tools | Low priority |
| `/unslop` | Turns AI-looking UIs into designs with character | Overlaps Hallmark and our installed unslop-ui; skip unless it beats them |
| `/obsidian-markdown` (from Obsidian) | Read and write an Obsidian vault | Only if notes live in Obsidian |
| `/brag` (`latent-spaces/brag`) | Turns a built project into a launch video with music, motion and share copy via the Hyperframes CLI. MIT, ~24k stars, needs Node 22+ and FFmpeg (checked 2026-12-10) | Writes `brag-output/`; what it sends to Hyperframes is undocumented, so skip it on private projects until the source is read. Overlaps video-shotcraft |
| `/understand` | Interactive map of a codebase | Overlaps Graphify; compare |
| `/planning-with-files` | Saves plans to files so long tasks survive `/clear` | GSD already does this; skip |
| `/mem-search` | Cross-session memory search | Check what it stores and where before use; we already use memory files and `/gsd-mempalace-*` |
| LobbyStack (MIT) | Open-source AI phone receptionist: Next.js, Postgres + pgvector with row-level security, Redis + BullMQ, Drizzle, Better Auth, AI SDK, Twilio/Telnyx, hosted with Dokploy | Reference architecture for voice-agent projects; its stack matches ours (Dokploy is the Coolify alternative; we stay on Coolify) |

The creators of the "10 game repos" (@scalingwithsoltane, five repos unnamed on screen), "10 Claude skills" and "16 animation repos" (@nicksrv.clips, about ten unnamed) videos hand out the full lists by comment or DM.

## Instruction hygiene (Anthropic, Dec 2026)

A video (chase_ai_, checked against secondary write-ups; I did not find Anthropic's original post) summarises Anthropic's "Unhobbling agent harnesses" guidance: ten habits that add cost and no gain on newer models. Its numbers come from a toy support-desk benchmark that Anthropic itself calls illustrative, so treat the figures as direction, not measurement. The ten: scripting every step; narrow tools; forced sub-agents (+55% cost); rules without a reason; a reviewer on every step (+89%); "double-check your work" (+23%); "think step by step"; severity tags; hidden resources; a token budget set too small. The fix is a goal plus a "done when", the reason for each rule, one completion check at the end, and tools and resources the model can see.

**Our setup against the ten (reviewed 2026-12-14):**
- **Reviewer on every step:** the closest match. A phase can run `ponytail-review`, `code-review`, `gsd-secure-phase`, `security-audit`, `hallmark` (looped), `design-critique`, SlopMonster, Lighthouse and a Codex review. They are gates at the end of a phase, not per tool call, but they stack. Consider one completion check per phase that runs the relevant ones, instead of all of them every time.
- **Rules without a reason:** most process rules state the rule, not the why (PWA, light/dark, loading states, responsive matrix, Codex review). Add a one-line "because" to each; the models do better when they know the purpose.
- **Scripting every step:** "walk every row of the ID'd table" and the fixed viewport list are prescriptive. Keep them for UI reviews, where completeness is the point, but state the goal ("no clipped text, no overlap at any size") first.
- **Forced sub-agents:** not forced, but "pass these rules to every sub-agent" copies the whole rule block into each one. Pass only the rules that sub-agent's task needs.
- **Not present:** "double-check", "think step by step", severity tags, a tiny token budget.
- **Done 2026-12-14:** the template and the global CLAUDE.md now give each process rule a one-line "Why", replace stacked reviews with one completion check per phase (one reviewer per diff, Codex once per PR), and tell sub-agents to receive only the rules they need.
- **Still to do:** run `/doctor prompt-audit` (Anthropic's audit for CLAUDE.md and skills; named in the video, not run here) on one real project's CLAUDE.md and on the global one, then decide what to cut. Changing the global process rules is your call; nothing was changed.

## MCP servers

| Server | Purpose | Notes |
| --- | --- | --- |
| context7 | Library docs | Core |
| chrome-devtools | Browser inspection | `claude mcp add chrome-devtools --scope user npx chrome-devtools-mcp@latest` |
| playwright | Browser automation | Via plugin |
| idea-reality (`mnemox-ai/idea-reality-mcp`, MIT) | Pre-build reality check: scans GitHub, HN, npm, PyPI and Product Hunt for existing competitors | `claude mcp add idea-reality -- uvx idea-reality-mcp`. Run it when starting a new project to test usefulness and find an underserved niche before planning |
| coolify | Operate a self-hosted Coolify (deploys, logs, env vars) | Needs the user's Coolify URL and token; keep tokens out of the repo |
| netdata | Infra metrics and alerts | Optional, for self-hosted infra |
| blender | 3D modelling via Blender | Optional, for 3D projects |

Never commit MCP tokens; use user-scope config or environment variables.

## GSD workflow settings worth copying

Spec-driven development with research, plan-check, verifier and code-review steps on, `auto_advance` off, `commit_docs` on, parallelization on. Per-agent model overrides are optional (see the model-allocation section in `claude-md-template.md`). Phase 1 of a new web project = infrastructure + coming-soon page; feature phases target the `test` branch.

## Everything here is a starting point

The user will add and adjust over time. When they name a new tool or preference, add a row to the right table above (and a line to `stack.md` or `dev-tooling.md` if it affects project setup) rather than creating a new file.
