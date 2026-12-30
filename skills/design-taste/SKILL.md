---
name: design-taste
description: Learns what the user actually likes before a site is designed. Shows about 20 designs one at a time for a love or a pass, finds what repeats in the loves and not in the passes, pitches each pattern as a rule with the designs it came from, and saves only the rules the user approves to a file that is read before any design work. Use before designing a new site, app or brand, when the user says "learn my taste", "learn my preferences", "I'll know it when I see it", "love or pass", or finds it hard to say what they like, and when they correct the look of something already built.
---

# Design taste

Two files hold approved rules. Read both before any design work; the site file wins where they disagree.

| File | Holds |
| --- | --- |
| `~/.claude/design-taste.md` | What the user likes on every site |
| `docs/design-taste.md` in the project | What this site needs, which can differ from their general taste |

**Nothing is written to either file until the user approves it.** Pitch first, always.

## Before a new site

### 1. Collect about 20 designs
- If the user has examples they love or dislike, start with those.
- Fill up from `project-starter`'s `references/inspiration.md`, the site's competitors, and the user's own sites.
- Vary them on purpose: light and dark, dense and airy, serif and sans, photo-led and type-led, quiet and loud, square and rounded. Twenty similar designs teach nothing.
- Skip what the general file already settles. If it has rules, 10 to 12 designs aimed at this site's open questions are enough.
- Screenshot each at 1280×900 as a JPEG (quality about 70) into one folder outside the repo, named after the design (`linear-home.jpg`). They are other people's work: for this review only, never commit or publish them.

### 2. Let the user vote
```
bun scripts/build-review.mjs <image-folder> <output.html> "<site name>"
```
(`node` works too.) It makes one self-contained page: one design at a time, Love / Pass / Skip, an optional one-line reason. Open it in the browser pane, or send the file if the user is on another device. They press **Copy results** and paste it back.

### 3. Find the patterns
Look at every image again next to its vote. Note for each: colour, type, spacing and density, layout, shape, imagery, motion, and tone of the copy. Then keep a pattern only if:
- it shows in at least 3 loves and at most 1 pass (a **do**), or in at least 3 passes and at most 1 love (an **avoid**); and
- you can state it so a stranger could check a page against it. "Clean and modern" is not a rule. "One accent colour, used only on buttons and links" is.

The user's own written reasons count more than what you see. One clear reason is enough to pitch a rule, marked as coming from a single design. Look for avoids as hard as for dos: people rarely say them unprompted.

### 4. Pitch
A numbered list, strongest first, at most 10:

> **3. Avoid: full-width stock photos of people behind the headline.** Passed 5 of 5: acme-home, northwind, … Loved 0.

Say where the votes disagree instead of smoothing it over. For each, the user can approve, reword or drop it, and say whether it is for every site or this one. Default to this site only.

### 5. Save what was approved
Use the user's own wording where they changed it.

```markdown
# Design taste: <every site | site name>
Last reviewed: <date>

## Do
- One accent colour, used only on buttons and links. (linear-home, stripe-docs, own: "calm")

## Avoid
- Stock photos of people behind the headline. (acme-home, northwind)
```

Then point the project's CLAUDE.md at it: "Before designing or changing UI, read `~/.claude/design-taste.md` and `docs/design-taste.md`."

## Afterwards
- When the user corrects the look of something ("too rounded", "I hate that gradient"), fix it, then pitch it as a rule in one line. Save only on a yes.
- In a UI review, check the page against each rule and report misses as `rule | where | fix`.
- Taste never overrides accessibility, contrast or the `ux-details-builder` design rules. Say so if a rule conflicts.
- If a new vote contradicts a saved rule, ask which one stands. Keep each file under about 25 rules.
