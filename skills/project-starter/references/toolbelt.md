# Specialist toolbelt

Reviewed 30 December 2026 against 45 local projects. Read this when a project needs a capability below. These are conditional choices, not a starter dependency list: keep working integrations, use the project's component system first, and check the current release and licence when adopting. Browser libraries don't automatically work in React Native. Core architecture is in `stack.md`; component systems, icons, motion and charts are in `ui-and-motion.md`.

**Use** = the pick when the need exists. **Option** = only for the stated reason.

## App code

| Need | Tool | Status | Boundary |
| --- | --- | --- | --- |
| Runtime validation | [Zod](https://zod.dev/) | Use | API inputs, forms, env config, external data. Enforce on the server; types alone validate nothing. Don't duplicate rules a CMS owns |
| Background jobs | [pg-boss](https://github.com/timgit/pg-boss) | Use | Runs in Postgres, so no extra service. The default queue in our projects; BullMQ on Redis for high volume or when Redis is already there |
| Logging | [Pino](https://getpino.io/) | Use | JSON logs with redaction for secrets and personal data |
| File storage | `@aws-sdk/client-s3` | Use | One client for R2 and B2; presigned URLs for private files |
| Images on the server | [sharp](https://sharp.pixelplumbing.com/) | Use | Resize, convert, strip metadata. Check the musl build loads in Alpine images |
| Sending mail | [Nodemailer](https://nodemailer.com/) | Use | SMTP by environment variable: Mailpit in test, Postal in production |
| Rich text editing | [Tiptap](https://tiptap.dev/) | Use | Sanitise stored HTML on the server. Payload projects use its own Lexical editor |
| Complex React forms | [React Hook Form](https://react-hook-form.com/) + Zod resolver | Option | Dynamic or many-field forms. Native forms with server actions and Zod cover most cases |
| Dates and time zones | Native `Intl` first, then [Luxon](https://github.com/moment/luxon) | Option | Time-zone schedules and DST. Store instants, keep the IANA zone, test DST changes |
| Translations | `react-i18next` (Shopify apps), `next-intl` (Next.js) | Option | Only when the product ships in more than one language |
| Discord bots | [discord.js](https://discord.js.org/) | Use | Bot token in Infisical |
| Typed clients for a public API | [OpenAPI Generator](https://openapi-generator.tech/) | Option | One versioned spec, reproducible in CI |

## Interface

Provide keyboard or button alternatives for every drag action, and test on touch.

| Need | Tool | Status | Boundary |
| --- | --- | --- | --- |
| Drag and drop, sortable lists | [dnd-kit](https://dndkit.com/) | Use | Keyboard support built in. New work: `@dnd-kit/react` (active, but pre-1.0, so pin it). `@dnd-kit/core` is stable with no release since December 2024 |
| Dashboards users rearrange and resize | [GridStack](https://gridstackjs.com/) | Option | MIT, no dependencies, about 100 KB before compression, touch support, React/Vue/Angular wrappers. Only when users arrange their own widgets; CSS grid covers fixed dashboards. Its docs don't mention keyboard control, so add move/resize buttons. Save layouts per user and validate them on the server. Load it on that page only. Majors are frequent: pin it. [react-grid-layout](https://github.com/react-grid-layout/react-grid-layout) is the React-only alternative |
| Data tables | [TanStack Table](https://tanstack.com/table) | Use | Headless, pairs with shadcn. Plain tables for short lists |
| Spreadsheet-style grids | [AG Grid](https://www.ag-grid.com/) Community | Option | Heavy editing or very large data. Enterprise features need a paid licence |
| Maps | [MapLibre GL](https://maplibre.org/) for vector maps, [Leaflet](https://leafletjs.com/) for simple markers | Use | Both free; tiles, geocoding and routing are separate services with their own limits. Mapbox only for a feature these lack (paid) |
| Carousels | CSS scroll snap first, then [Swiper](https://swiperjs.com/) | Option | Import only the modules used; no forced autoplay |
| Command menu, toasts | `cmdk`, `sonner` | Use | Both come through shadcn |
| 3D | [Three.js](https://threejs.org/) | Use | glTF/GLB, lazy-loaded, static fallback. A viewer doesn't prove a model is printable |
| Installable app (PWA) | Web manifest plus a small service worker; [Serwist](https://serwist.pages.dev/) for offline caching | Use | Never cache signed-in pages. Two manifests where public and staff sides differ. Install steps and the one-time bar for signed-in people: `install-and-consent.md` |

## Media and AI

| Need | Tool | Status | Boundary |
| --- | --- | --- | --- |
| Image moderation signal | [NSFWJS](https://github.com/infinitered/nsfwjs) | Option | Triage only. Enforce on the server and send unclear cases to a person. Not age or consent verification |
| Audio tools | [Tone.js](https://tonejs.github.io/) | Option | Synthesis and sequencing; plain playback doesn't need it |
| Generative art | [p5.js](https://p5js.org/) | Option | Sketches; Three.js for 3D |
| Classification and routing | [Cloudflare Clef](https://blog.cloudflare.com/clef-decision-models/), [TypeSafe Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev) | Experimental | Behind an adapter with budgets, thresholds and a fallback. Test on labelled examples first. Never for authorisation, and don't buy a GPU server for it |

## Testing and performance

| Need | Tool | Status | Boundary |
| --- | --- | --- | --- |
| Unit and integration tests | [Vitest](https://vitest.dev/) | Use | The default runner; start it with `bun run test`, because `bun test` runs Bun's own runner instead. Keep an existing suite that works |
| Real database in tests | [Testcontainers](https://node.testcontainers.org/) (Postgres) | Use | Instead of mocking SQL |
| Browser journeys | [Playwright](https://playwright.dev/) | Use | Login, forms, purchases. Wait for a state or animation end, never a fixed delay |
| Accessibility checks | `@axe-core/playwright` | Use | In the same journeys, both themes. Catches only part of WCAG, so still do the keyboard pass |
| Release performance gate | [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/), [PageSpeed Insights](https://pagespeed.web.dev/) | Use | Lighthouse for pre-launch pages, PageSpeed for public ones |
| Slow page still unexplained | [WebPageTest](https://www.webpagetest.org/) | Option | Waterfalls and real devices |

## Keep only where already installed

Don't add these to new projects, and don't migrate working code just to remove them: Formik, Cypress, Lodash, Day.js, dotenv (runtimes load `.env` themselves), React Datepicker, SortableJS, react-spring, Locomotive Scroll, NextAuth (use Better Auth).

**Avoid:** Shopify Draggable (archived), React DnD (no release since 2022), Grid.js (no release since 2024), fullPage.js (GPL or paid; CSS scroll snap does it), Hammer.js (use Pointer Events).
