---
name: design-taste
description: Learns what the user actually likes before anything is designed - websites, apps, brands, graphics, fashion, physical products, games. Shows about 20 designs one at a time for a love or a pass, finds what repeats in the loves and not in the passes, pitches each pattern as a rule with the designs it came from, and saves only the rules the user approves to a file that is read before any design work. Use at the start of every new project with a visual side and before any new design or redesign (site, app, UI, logo, poster, garment, merch, product, packaging, game art or game UI), even if the user doesn't ask for it, and when the user says "learn my taste", "learn my preferences", "I'll know it when I see it", "love or pass", or finds it hard to say what they like, and when they correct the look of something already built.
---

# Design taste

Two files hold approved rules. Read both before any design work; the project file wins where they disagree.

| File | Holds |
| --- | --- |
| `~/.claude/design-taste.md` | What the user likes in every project, under a heading per kind of design |
| `docs/design-taste.md` in the project | What this project needs, which can differ from their general taste |

**Nothing is written to either file until the user approves it.** Pitch first, always.

## When to run the vote

- **Run it** before the first design of a new project, a redesign, or a kind of design the files don't cover yet. Liking something on a jacket says little about a dashboard, so rules from one kind never count for another unless the user saved them under "Everything".
- **Don't run it** for a small change to an existing design, or when the project file already covers this kind of design. Read the rules and get on with it.
- If the user wants to skip it, skip it: say which saved rules you are using, and that the rest is a guess.

## Before a new design

### 1. Collect about 20 designs
- If the user has examples they love or dislike, start with those.
- Fill up from the table below, the project's competitors, and the user's own past work. A project that spans kinds (a clothing brand and its shop) gets a separate vote for each.
- Vary them on purpose, along the lines in the table. Twenty similar designs teach nothing.
- Skip what the general file already settles. If it has rules for this kind, 10 to 12 designs aimed at the project's open questions are enough.

| Kind | Where to look | Vary | Note for each design |
| --- | --- | --- | --- |
| Website, app, UI | `project-starter`'s `references/inspiration.md` | light and dark, dense and airy, serif and sans, photo-led and type-led, square and rounded | colour, type, spacing and density, layout, shape, imagery, motion, tone of the copy |
| Brand, logo, graphics, posters | brand and poster archives, record sleeves, packaging | wordmark and symbol, flat and textured, ordered and chaotic, loud and quiet | colour, lettering, composition, texture, illustration style, amount of detail |
| Fashion, merch | brand lookbooks and shop pages, runway photos | fitted and oversized, plain and graphic, muted and bright, technical and classic | silhouette, fabric, colour, print size and placement, hardware, wear and finish |
| Physical product, packaging | maker sites, design award galleries | soft and hard edges, exposed and hidden parts, matte and gloss, playful and serious | form, proportion, material, colour and finish, controls, joins and details |
| Game | store pages, trailers, game UI galleries | realistic and stylised, pixel and 3D, bright and grim, minimal and busy HUD | art style, palette, lighting, characters, world, HUD and menus, mood |

For anything else, pick the lines that people in that field argue about.

- Save each as a JPEG (quality about 70) in one folder outside the repo, named after the design (`linear-home.jpg`). For websites, screenshot at 1280×900. For the rest, use one clear image that shows the whole thing. They are other people's work: for this review only, never commit or publish them.

### 2. Let the user vote
```
bun scripts/build-review.mjs <image-folder> <output.html> "<project name>"
```
(`node` works too.) It makes one self-contained page: one design at a time, Love / Pass / Skip, an optional one-line reason. Open it in the browser pane, or send the file if the user is on another device. They press **Copy results** and paste it back.

### 3. Find the patterns
Look at every image again next to its vote and note what the last column of the table lists. Judge motion and feel only if the user saw them; a still can't show either. Then keep a pattern only if:
- it shows in at least 3 loves and at most 1 pass (a **do**), or in at least 3 passes and at most 1 love (an **avoid**); and
- you can state it so a stranger could check a design against it. "Clean and modern" is not a rule. "One accent colour, used only on buttons and links" is; so is "One chest print at most, under 10 cm wide".

The user's own written reasons count more than what you see. One clear reason is enough to pitch a rule, marked as coming from a single design. Look for avoids as hard as for dos: people rarely say them unprompted.

### 4. Pitch
A numbered list, strongest first, at most 10:

> **3. Avoid: full-width stock photos of people behind the headline.** Passed 5 of 5: acme-home, northwind, … Loved 0.

Say where the votes disagree instead of smoothing it over. For each, the user can approve, reword or drop it, and say whether it is for this project, every project of this kind, or everything. Default to this project only.

### 5. Save what was approved
Use the user's own wording where they changed it.

```markdown
# Design taste: <every project | project name>
Last reviewed: <date>

## Web and app UI

### Do
- One accent colour, used only on buttons and links. (linear-home, stripe-docs, own: "calm")

### Avoid
- Stock photos of people behind the headline. (acme-home, northwind)
```

Use one `##` heading per kind of design, and `## Everything` for rules the user wants everywhere.

Then point the project's CLAUDE.md at it: "Before any design work, read `~/.claude/design-taste.md` and `docs/design-taste.md`."

## Afterwards
- When the user corrects the look of something ("too rounded", "I hate that gradient"), fix it, then pitch it as a rule in one line. Save only on a yes.
- In a design review, check the work against each rule and report misses as `rule | where | fix`.
- Taste never overrides accessibility, contrast or the `ux-details-builder` design rules. Say so if a rule conflicts.
- If a new vote contradicts a saved rule, ask which one stands. Keep each kind under about 25 rules.
