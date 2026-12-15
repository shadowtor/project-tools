# Optional supporting services

Moved out of `stack.md` to keep that file short. Add one only for a named requirement. Same content.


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
