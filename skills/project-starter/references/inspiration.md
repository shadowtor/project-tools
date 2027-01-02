# Design inspiration and asset sources

For ideas and spot assets only. Never copy a design outright, and check each source's licence before shipping anything from it. The rules for components and motion are in `ui-and-motion.md`.

## Where to look

| Need | Start here | Also |
| --- | --- | --- |
| Real UI screens | pixlpin.com, recent.design | godly.website, land-book.com (landing pages), collectui.com (by component), screensdesign.com (apps), inspora.design |
| Search screens by colour, type or motion | yum.design: `claude mcp add --transport http yum https://yum.design/mcp`. Free plan is 20 searches a day; ask before upgrading | - |
| Palettes | colorhunt.co | - |
| Fonts | fontjoy.com (pairings) | fontinlogo.com (fonts real brands use), arcoty.pe |
| Backgrounds | haikei.app (SVG blobs and waves; free tier needs attribution) | - |
| Icons beyond the project set | dooicons (free, SVG/PNG/JSX), iconly.pro (style reference) | iconly.design |
| Illustration for empty states | Kitbitz (2,000+ hand-drawn) | - |
| Artistic QR codes | visualcodes.aleksandra.design; confirm the code still scans | - |
| Prompts and motion ideas | motionsites.ai, recordmee.com, bencho.dev (small 3D and particles) | - |

No licence is stated on the dooicons, Kitbitz and Iconly pages. The "Also" column and the last row were seen but not checked at source.

## Effects to borrow

Copy only what the design needs and restyle it to the brand tokens. Anything using WebGL must lazy-load, have a static fallback, keep LCP within budget and switch off under `prefers-reduced-motion`.

- **Components:** Componentry (animated React, via the shadcn CLI or MCP), Kexsio (heroes, backgrounds, buttons, text), dqnamo lab (small interface studies; no licence stated, ideas only).
- **Loaders:** Loading UI, loading.dev (`npm install loading-dev`, React 19+). They support the skeleton rule, they don't replace it.
- **3D projects only:** ThreeUI (Three.js components and shaders), Glass3D (glass effects), Jolt Physics (`JoltPhysics.js`, MIT), Effekseer (`EffekseerForWebGL`, MIT, particles). To rig a model for animation: the Blender MCP (`rig_model`) first; SkinTokens (`VAST-AI-Research/SkinTokens`, MIT, replaces UniRig) needs an NVIDIA card with 14 GB or more, or its Hugging Face demo, which uploads the model, so never private client work. Not tried yet.
- **Page transitions:** native view transitions first (`modern-web-guidance`); SSGOI only where they fall short.
- **Hand-drawn or sketch style:** Rough.js, Manim (maths), sakuga-vfx, pixelfx, huashu-art-motion, anidoodle, papercraft. Names seen on screen, not verified.
- **Clay stop-motion:** `fournarin/claymation` (Three.js, MIT); also brings a visitor's own drawing to life. See `reviewed-packs.md`.
- **Crash-to-hacked easter egg:** anantagame.com/aeriebank (seen 2027-01-02; the user loves it). A believable site tears into static as you scroll, shows a fake blue screen, then returns with the same layout in hacker colours and its copy crossed out and rewritten. Built from a 1.4 s video plus ordinary styling, no 3D. Use it as a hidden extra, 404 page or launch reveal on bold brands. Play it once, make it skippable, load it only when triggered, never in cart, checkout or account pages, no more than three flashes a second, and a calm version under reduced motion. For the fake boot or install text, see `buyukakyuz/install-nothing` (terminal program, MIT per GitHub; copy the idea).

### Forge fragments (seen 2026-12-14)

All under `https://forge.ui8.ai/share/`. Only "holo" rendered when we looked, so the rest were judged by title: open one in a normal browser before choosing it.

| Fragment | Link |
| --- | --- |
| holo (3D HUD, many tunable parameters) | frag_8d05f23f-6cfe-4bbe-aeb2-424ec5c6b40c |
| 3D Tracking | frag_6d944b64-2a9a-40c8-a0be-2628182fe2cf |
| Logo reveal | frag_503cc6fa-fc72-4239-9472-c3a63d120f84 |
| Dither studio | frag_5402aba0-e2a4-4621-a192-7d0a6c6dbc7d |
| Glass lens | frag_d2cbad80-4460-4416-8a15-dda01eaacd98 |
| Gradient lab | frag_5d1de479-b927-4ce3-a8bc-3ca16e14a968 |
| ASCII render | frag_9b542c7d-87bc-4c7a-9cce-70a13f99cefe |
