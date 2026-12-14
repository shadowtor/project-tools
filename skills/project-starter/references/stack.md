# Stack defaults

Standing defaults unless the user overrides them or a documented requirement makes them unsuitable. Don't re-research settled choices. Choose the smallest combination that meets the requirements. Prefer maintainable, mostly free, open-source and self-hostable software; Cloudflare and Shopify are intentional hosted choices. Free-to-use, source-available and open-source are not interchangeable: check licences and plan limits for the actual use (n8n and Directus especially).

Preserve an existing project's architecture. Record the selected stack, exceptions and service ownership in the project's CLAUDE.md / planning docs so planners and executors inherit them.

## Architecture decision table

| Requirement | Starting stack | Boundary |
| --- | --- | --- |
| Marketing, business, portfolio, blog, docs, community site | Astro | Add a CMS only when someone needs an editing interface |
| Site with client-editable content | Astro + EmDash | EmDash runs inside the Astro app; confirm supported DB, adapter and media storage |
| Custom SaaS, portal, dashboard, authenticated app | Next.js + PostgreSQL + Drizzle | Add auth and services only as needed |
| App with substantial content/admin/backend | Next.js + Payload + PostgreSQL | Payload owns its collections, permissions, APIs, migrations |
| Simple SaaS needing a bundle of backend services fast | Next.js + Supabase | When auth, storage, realtime and generated APIs justify it |
| Cross-platform iOS/Android (optionally with web) | Expo + React Native + TypeScript | Reuse the selected backend; EAS is optional |
| Mobile with a justified exception | Flutter, or native Swift/Kotlin | Only for a documented reason (existing codebase, deep platform needs) |
| Internal/data-heavy app | Next.js + Mantine, or Directus | Directus when a DB admin UI + APIs is enough |
| Ecommerce | Shopify; Hydrogen + Oxygen for custom headless | Keep products, checkout, payments, orders in Shopify |
| Ecommerce Shopify can't serve (custom B2B, marketplace, multi-vendor, complex multi-region, own the data, no per-transaction/app fees) | Medusa (self-hosted on Coolify) + PostgreSQL + Redis, Next.js storefront | Documented reason required; Medusa owns commerce data and its migrations. Use only the MIT-licensed parts - Enterprise Edition materials need a paid licence |
| Existing WordPress | WordPress (+ WooCommerce if needed) | Preserve existing investment and plugins |
| Desktop application (speed-critical or local-first) | Rust + Tauri, web UI (React + Tailwind + shadcn) in the webview | Rust owns the performance-critical and OS-facing code; verify current Tauri/plugin support at setup. Use Electron only for a documented compatibility need |
| Bot, worker, automation, service with no frontend | Appropriate runtime + Docker | Skip website launch rules |

## Where to use the preferred technologies

| Technology | Use it for | Don't use it for |
| --- | --- | --- |
| **Next.js** | Any authenticated web app, SaaS, portal, dashboard; Payload-backed apps; the web half of a web + mobile product | Content-led marketing sites (use Astro) |
| **Rust** | Desktop apps (via Tauri), CLIs, and performance- or memory-critical services and libraries; native modules/WASM where JS is the measured bottleneck | CRUD web apps and anything where JS/TS is fast enough - the build and hiring cost isn't worth it |
| **Semi Design** | First pick for React app, portal and admin UI (after the spike in "UI and motion") | Mixing with shadcn or Mantine in one frontend |
| **Tailwind + shadcn/ui** | Custom or brand-led React UI when Semi doesn't fit (Next.js, Tauri webview); Tailwind alone (+ daisyUI) for Astro | Mantine-based admin tools (don't mix systems) |
| **Node.js** | Production runtime for Next.js and most server code (latest LTS, pinned in `.nvmrc`, `engines`, Dockerfile, CI) | - |
| **Bun** (preferred for speed) | Package manager (`bun install`), script and task runner, test runner, standalone services/workers/CLIs that don't depend on Node-only APIs | Production runtime for Next.js unless verified end to end (build, deploy image, native deps, Docker); keep the Node LTS pin as the fallback and record the decision |
| **PostgreSQL** | Default store for all custom application data | Caching, queues, ephemeral state (Redis) |
| **Drizzle ORM** (default) / **Prisma** | Type-safe access to a schema the app owns. Drizzle for SQL-close control and light runtime; Prisma when the project already uses it or its migration/Studio workflow is wanted | Both on one schema - one ORM and one migration owner per database; neither over CMS-managed tables |
| **Redis** | Rate limiting, background jobs/queues, locks, sessions, caches - only once a concrete need appears | Authoritative business records (Postgres) |
| **React Native + Expo** | iOS/Android apps, optionally alongside a Next.js web app sharing one backend and Zod/TypeScript contracts | Content sites and desktop apps |

Rule of thumb: Next.js + Postgres + Drizzle on Bun tooling (Node LTS at runtime) is the default web-app path; add Redis when rate limits or queues are needed; add Expo for mobile; reach for Rust when the product is a desktop app or has a measured performance hotspot.

## Core technologies

| Technology | Purpose | Notes |
| --- | --- | --- |
| Astro | Content-focused sites | Islands where interactivity is needed |
| EmDash | Astro CMS | Preferred when an Astro site needs editable collections |
| Next.js | Web apps | TypeScript for custom app code |
| Payload | App CMS/backend | Don't add to a simple site with no backend need |
| PostgreSQL | Relational data | Private networking, versioned migrations; packaged services use their supported engines |
| Drizzle ORM | Type-safe SQL + schema | For app-owned schema; never layer a Drizzle schema over CMS-managed tables |
| Docker + Coolify | Packaging, deployment | Default for self-hosted apps, DBs, workers |
| Cloudflare | DNS, CDN, edge, tunnels | Tunnels for web ingress, Access for restricted UIs, Turnstile for public forms |

## UI and motion

Choose **one** component system per frontend:
- **Semi Design** (`@douyinfe/semi-ui`, ByteDance, semi.design): first pick for React apps, portals and admin UIs that want a full, clean design system. MIT on npm (GitHub shows no SPDX licence, so confirm the LICENSE file), ~10.7k stars, active; thousands of design tokens, dark mode on any theme, 10+ languages with automatic RTL, a Figma kit and an MCP/skills page for agents. Gaps to check in a one-page spike before committing: Next.js App Router and SSR support is undocumented (components need `'use client'`), React 19 is unconfirmed (peer range is `>=16`), keyboard and focus support is "frequently used components, not all", and Tailwind coexistence is thin. Record the spike result in the project's CLAUDE.md. Marketing and brand-led custom UI still use the options below.
- Tailwind + daisyUI: default for Astro and straightforward sites.
- Tailwind + shadcn/ui + Kibo UI: custom Next.js products.
- Mantine: dashboards, admin panels, data-heavy internal tools.
- Astryx (`meta/astryx`, MIT, beta): Meta's design system with 150+ accessible components, theming via CSS variables and dark mode; an option for account/admin-heavy React 19 apps that want a full design system instead of shadcn. Needs React 19 and StyleX; check it's out of beta and fits the brand before choosing it.

Design inspiration: browse pixlpin.com for real UI examples so designs feel clean and hand-made rather than generic; use it as reference, never copy a design outright.

Icons and illustration (pick one icon set per project, never mix styles): Iconoir (MIT, 1,671 icons, React/React Native/Vue/CSS packages) is the default clean set; Font Awesome stays an option via the `icons` plugin. Use dooicons (free, MCP/prompt-driven SVG/PNG/JSX export) and Kitbitz (2,000+ hand-drawn illustrations) for empty states and spot art, and Iconly (iconly.pro) as a style reference. Check each one's licence before shipping its assets (dooicons, Kitbitz and Iconly state none on their pages).

Copy-in UI and effects (reference for ideas first; copy only what the design needs, restyled to the brand tokens, and check the licence): Componentry (animated React components via shadcn CLI or MCP), Kexsio (live gallery of heroes, backgrounds, buttons, text and 3D effects), dqnamo lab (small interface studies such as hold-to-confirm and tactile buttons; no licence stated, ideas only), Loading UI and loading.dev (spinners and loaders; loading.dev is `npm install loading-dev`, React 19+; they back the skeleton/loading-state rule, not replace it), ThreeUI (copy-ready Three.js components and shaders) and Glass3D (glass-effect generator) for 3D projects only, SSGOI (page transitions on the Web Animations API; consider only where native view transitions per `modern-web-guidance` don't cover the need).

Hand-drawn or sketch-style motion (illustration sites, explainers): Rough.js for pencil-sketch shapes (about 20k stars), Manim for maths animations, sakuga-vfx (anime smoke and impacts), pixelfx (retro pixel effects), huashu-art-motion (paintings that move), anidoodle, papercraft and a WebGL fluid effect (repo names seen on screen, not verified); check licence and reduced-motion. Short CSS tricks (rotating glow with `@property`, `counter-reset`, `background-clip: text`, `clip-path: inset()`, `:focus-within`) are covered by `modern-web-guidance`: search it first.

Artistic QR codes from an image: visualcodes.aleksandra.design (free; confirm the code still scans and its licence before using one in a campaign).

Design inspiration: also browse recent.design (curated web, branding, motion and illustration) alongside pixlpin.com. yum.design searches 34,000 real app and website screens with their hex colours, type and motion, and has an MCP (`claude mcp add --transport http yum https://yum.design/mcp`); the free plan is 20 searches a day, Pro is paid, so ask before upgrading. Screens belong to their makers: reference only, never copy. Also: godly.website (curated site inspiration by category), colorhunt.co (free curated palettes), fontjoy.com (font pairing generator; check the licence of the fonts it picks) and haikei.app (SVG blobs, waves and backgrounds; the Pro tier removes attribution and unlocks hi-res export). More inspiration and asset sites seen (not checked at source): land-book.com (landing pages by industry), collectui.com (UI patterns by component), screensdesign.com (app screens), inspora.design, iconly.design, bencho.dev (small 3D and particle effects), recordmee.com (design prompts and skills), motionsites.ai and studio.motionsites.ai (scroll and 3D site prompts, browser editor), fontinlogo.com (fonts used by real brands) and arcoty.pe (font discovery). Check each licence and terms before using anything from them. Forge (forge.ui8.ai) shared fragments to borrow effects and styling from, seen 2026-12-14: generative-visual fragments "holo" (3D sci-fi HUD with layers, bloom, depth of field, film grain, topographic contours; the only one that rendered in the in-app browser, and it exposes dozens of tunable parameters), "3D Tracking", "Logo reveal", "Dither studio", "Glass lens", "Gradient lab" and "ASCII render"; and document-style fragments "Component states", "Brand deck", "Brand guidelines", "Social kit", "Business card and letterhead", "Invoice" and "Proposal". Most showed only a dark loading state in the pane, so I judged them by title, not by looking at them: open them in a normal browser before choosing one. Any of the WebGL ones used on a site must follow the existing rules: lazy-load, static fallback image, LCP within budget, `prefers-reduced-motion` off switch. Links: frag_8d05f23f-6cfe-4bbe-aeb2-424ec5c6b40c (holo), frag_6d944b64-2a9a-40c8-a0be-2628182fe2cf (3D Tracking), frag_503cc6fa-fc72-4239-9472-c3a63d120f84 (Logo reveal), frag_5402aba0-e2a4-4621-a192-7d0a6c6dbc7d (Dither studio), frag_d2cbad80-4460-4416-8a15-dda01eaacd98 (Glass lens), frag_5d1de479-b927-4ce3-a8bc-3ca16e14a968 (Gradient lab), frag_9b542c7d-87bc-4c7a-9cce-70a13f99cefe (ASCII render), all under `https://forge.ui8.ai/share/`. Responsive layout rule of thumb (ale.uiux, matches our viewport matrix): mobile 4 columns with 16 px margins and bottom navigation, tablet 8 columns with list and detail side by side and a side rail, web 12 columns with a max text width; set breakpoints where the layout breaks, not by device. Game and effects references: Jolt Physics (MIT, with a WASM build in `JoltPhysics.js`, MIT) and Effekseer (MIT, with `EffekseerForWebGL`, MIT) for particle effects in 3D web projects.

Reskin through theme tokens and CSS variables first. Charts: Chart.js (react-chartjs-2 in React) with accessible labels and a text/table equivalent. Motion: GSAP or Anime.js, not both; Motion or react-spring only for a concrete need. Respect `prefers-reduced-motion`, protect LCP/CLS, don't add an animation library when CSS suffices. Specialist libraries: see `toolbelt.md`.

## Cloudflare speed, tags and consent (sites proxied through Cloudflare)

Not for Shopify stores (they can't sit behind the Cloudflare proxy; use Shopify's Customer Privacy API and Web Pixels there). Check current plan limits before relying on any of these.
- **Always on (free):** HTTP/3, Brotli, Early Hints, Tiered Cache; Cache Rules for static assets, images and fonts (never cache signed-in or admin HTML); Web Analytics plus Observatory for real-user speed alongside the release Lighthouse gate; WAF managed rules and Bot Fight Mode as a baseline; Turnstile on public forms; Access on admin and `test.` sites; Page Shield to see which third-party scripts actually load.
- **Zaraz (tag manager and consent):** use when a site has two or more third-party tags (GA4, Meta/TikTok pixels) or needs a consent banner; skip for a single analytics tag (Cloudflare Web Analytics is simpler). It runs tags at the edge off the main thread, which helps INP and LCP. Free up to 1,000,000 events a month, then $5 per extra million; past the limit without the paid plan Zaraz switches off until the next billing cycle, so set up the usage alerts. Its consent banner is opt-in per purpose: assign every tool to a purpose (untagged tools skip consent) and add a visible "cookie settings" link calling `zaraz.showConsentModal()`. Confirm Google Consent Mode v2 support before using it for Google Ads. Record each tool and its purpose in the project docs.
- **R2 and Images:** R2 for hot files (see storage below); edge image resizing only within its free allowance.
- **Skip:** Rocket Loader (breaks scripts, hurts INP). Use Speculation Rules (native, see `modern-web-guidance`) for next-page prefetch.

## Web platform standards (required for every web-based project)

Use `modern-web-guidance` (GoogleChrome; see `claude-setup.md`) as the source for current HTML/CSS/JS practice and browser support. Prefer native platform features (dialog/popover, view transitions, container queries, `:has()`, scroll-driven animation and so on) over libraries when Baseline support fits the project's browser targets; fall back with small custom code, not heavy polyfills. Keep the plugin on AutoUpdate so the guidance stays current.

## Mobile

Expo + React Native + TypeScript with Expo Router; NativeWind and React Native Reusables optional. EAS Build/Submit/Update are optional conveniences - keep a documented build path that works without paid Expo services, prefer local builds or self-hosted CI, and don't promise "free" (store accounts, Mac/macOS runner for iOS, backend hosting all cost money). Share one backend, auth authority and data model between web and mobile; keep platform UI separate; native clients can't rely on browser cookies or Next.js server actions alone.

Decision tree: content/search-driven -> Astro; account areas without native needs -> Next.js (PWA if enough); app-store, repeated use, offline, device features -> Expo; both -> Next.js + Expo sharing the backend; Flutter/native only for documented reasons.

## Optional supporting tools (add only for a named requirement)

| Tool | Use |
| --- | --- |
| n8n | Workflow automation across APIs/webhooks |
| Supabase / Appwrite | BaaS (pick at most one; use its auth rather than adding Better Auth) |
| Directus | Staff admin over structured data |
| Better Auth | Custom TypeScript app auth when the backend has none |
| Authentik | Central SSO across several services |
| Cloudflare R2 | Hot, frequently served files (zero egress); keep restricted files private and serve via signed URLs or an authenticated route |
| Backblaze B2 | Cold/bulk storage: backups, archives, uploads, exports; scoped keys; immutable backups; check data-residency before storing personal data offshore |
| Redis | Cache, queues, rate limiting, locks; Postgres stays authoritative |
| Search | Start with Postgres full-text search (`tsvector` + GIN, `pg_trgm` for fuzzy); no extra service. Add Meilisearch (`meilisearch/meilisearch`, ~60k stars, active) when you need typo-tolerant instant search: community edition is MIT, but some enterprise features are BUSL-1.1 (check which you use); sync from Postgres, never make it the source of truth; never expose the master key to the browser, use tenant tokens or search-only keys. Typesense is GPL-3.0 (self-hosting is fine, check before bundling). Orama (Apache-2.0, ~10k stars) for small in-browser search; Pagefind (MIT, ~5.6k stars) for static-site search (Astro). Not installed or tried |
| Vectors and queues in Postgres | pgvector (PostgreSQL licence, ~24k stars) for embeddings before adding a vector database; pg-boss (MIT, ~4k stars, active) for background jobs when Redis isn't otherwise needed. ParadeDB (AGPL-3.0, ~9.6k stars) adds BM25 search inside Postgres: AGPL, so check before using. Not installed or tried |
| Cloudflare Web Analytics | Default cookieless analytics (no consent banner needed); off on `test.` |
| Umami | Full analytics when needed (self-hosted or cloud) |
| Microsoft Clarity | Free session replay and heatmaps for UX debugging, only on projects that need to see where users get stuck. It sets analytics cookies (`_clck`, `_clsk`), so it goes behind consent: add the tag through Zaraz or the consent banner and call `clarity('consent', ...)`; without a consent signal EEA/UK/CH visitors get no recordings. Mask all form inputs and payment/account screens, never record staff/admin dashboards, off on `test.`, list it in the privacy policy. Don't run it alongside PostHog replay (pick one) |

| Anubis (`TecharoHQ/anubis`, MIT, ~25k stars, active) | Reverse-proxy proof-of-work check that stops AI crawlers hammering a self-hosted site (Go, sits in front of the app, e.g. in Traefik/Coolify). Use only when crawler load is a measured problem on a site not already behind Cloudflare Bot Fight Mode or Turnstile; it adds a challenge page for visitors, so exempt search-engine bots and feeds you want indexed, and test the challenge on phones. Not installed or tried |
| Uptime Kuma | Availability monitoring, ideally outside the app's failure domain |
| GlitchTip or PostHog | Error tracking - pick one primary; PostHog adds replay/product context |
| Listmonk + Postal | Newsletters (Listmonk) and delivery (Postal); double opt-in, unsubscribe, bounce handling |
| Mailpit | Mail catcher for local and `test` environments |
| Fail2Ban (+ Fail2Ban UI) | Log-based bans on Linux hosts you administer |

## Secrets and credentials

Default: **self-hosted Infisical** (run as a Coolify service, one shared instance for all solo projects) instead of per-project `.env` / `.infra` files. No per-seat SaaS cost; Doppler and Infisical Cloud are acceptable only if self-hosting isn't an option.

- One Infisical project per app, with `dev`, `test` and `prod` environments. Coolify gets prod secrets through Infisical's Coolify integration (or Coolify's own env store as the runtime fallback), so a down Infisical never blocks a running app.
- Claude and local dev: a read-only **machine identity per project, scoped to `dev` and `test` only, never `prod`**. Run commands as `infisical run --env=dev -- <cmd>` so secrets are injected into the process and never written to a file or printed.
- The machine identity's client ID/secret is the one credential kept outside Infisical (user-level environment variables or a password manager), never in the repo.
- Back up `ENCRYPTION_KEY` and `AUTH_SECRET` separately from the server (password manager); losing them makes every secret unrecoverable. Schedule Postgres backups and test a restore.
- Put the Infisical admin UI behind Cloudflare Access; databases stay on the private network.
- Commit only a `.env.example` listing variable names with no values. `.env*` stays gitignored and excluded from Graphify.

## Avoid overlapping responsibilities

- One CMS/backend per set of models; don't stack EmDash, Payload and Directus over the same data.
- One migration owner per schema; one session/auth authority (SSO and Cloudflare Access don't replace app authorization).
- One storage owner per file flow; split R2 vs B2 by access pattern, not by project.
- Uptime checks reachability; error tracking captures exceptions; don't collect exceptions twice by default.

## Email

Mail transport is chosen by environment variables only (`SMTP_HOST/PORT/USER/PASS/SECURE`, `MAIL_FROM`); code never branches on environment. Local and `test` send to Mailpit and never receive production credentials; production uses the real SMTP service. Mailpit can't prove deliverability: before launch, configure SPF, DKIM, DMARC, return-path and PTR, send to an owned inbox, and confirm bounces are handled.

## Hosting and deploy

- Build in GitHub-hosted Actions, push an image to GHCR (commit-SHA tag + moving branch tag), and have the host pull the finished image; deploy only after verification and publishing succeed. Keep builds off shared production servers.
- Design for the free allowance (public repos free; private repos share plan minutes); cache, cancel superseded runs, short artifact retention, no surprise overages.
- Build-time public variables as build args; runtime secrets in the host's secret store; never in the repo or the frontend bundle. Pin third-party actions and reusable workflows to full commit SHAs, with Dependabot for `github-actions`.
- Default-deny inbound on new Linux hosts; SSH keys only, no password or root login; verify real exposure (Docker-published ports can bypass host firewalls); keep databases and queues on private networks; protect admin UIs with SSO/Access.
- Enable security updates; set up swap on every host.

## Database and persistence

PostgreSQL for custom app data. Versioned migrations, foreign keys, constraints and `NOT NULL` over validation-only rules. Created/updated timestamps on app-owned records and an audit trail for sensitive changes. Scheduled backups with tested restores, including volumes and service config. A backup carries every category of personal data the database holds, so record where it's stored and confirm that's acceptable; encrypt with a key held separately where it isn't. Separate credentials per service; never expose a database publicly.

## Ecommerce

Shopify for established or larger stores; standard themes for ordinary customisation, Hydrogen + Oxygen when a custom headless storefront is justified (it's a separate architecture, not a theme plugin). WooCommerce when an existing WordPress investment, required plugins or mandatory self-hosting justifies it. Medusa (github.com/medusajs/medusa) when the store needs custom commerce logic Shopify can't model well - B2B pricing and quotes, marketplaces, multi-vendor, unusual multi-region setups - or must keep commerce data self-hosted; it's TypeScript on Node with PostgreSQL and Redis and runs on Coolify like the rest of the stack. Stay on its MIT-licensed core; check that no Enterprise Edition material is used without a commercial agreement. Don't custom-build core commerce.

## Website launch flow

1. **`main` before launch:** an on-brand, fast coming-soon page on the real domain with correct metadata (plus a notify-me form only if launch-list collection is part of the project).
2. **`test` during development:** the real build on `test.<domain>`, behind Cloudflare Access and `noindex` (noindex alone is not access control); test data, secrets and email isolated from production.
3. **Launch:** validate, then merge `test` into `main`; verify production config, migrations, forms and indexing. For GSD roadmaps, put infrastructure and the coming-soon page in Phase 1.

## Keep choices current

At setup, verify current stable releases and supported integrations from official docs, Context7 or registries - not memory. Follow vendor docs over old tutorials. Pin Docker images and keep lockfiles; enable Renovate or Dependabot. Flag deprecated or unmaintained choices and name a replacement. Record the actual components, deployment targets, schema/auth owners, backup/restore approach and exceptions in project docs; keep optional tools out of deployment until a requirement activates them.

## Personal overrides

Hosts, domains, shared-service URLs, tunnel IDs and accounts are not stored in this repo. Put them in the user's own CLAUDE.md or a private local skill.
