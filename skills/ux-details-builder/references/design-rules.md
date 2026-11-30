# Design rules

Rules to follow when designing UI and to check during every UI review. Each one is a default, not a law: break it only for a stated reason. Report a violation as `rule | where (file:line or screen) | fix`.

Accessibility always wins: a rule never justifies removing a keyboard path, a visible label, focus styles or sufficient contrast.

## Layout and spacing

1. **Space makes groups.** Related items sit close; separate groups get clearly more space (e.g. 8-16px inside a group, 32-48px between groups). Use one spacing scale (4/8px based) everywhere.
2. **Fewer boxes.** Don't wrap every item in a border or card; let spacing and type create structure. Add a surface (card, tint, shadow) only to the one thing that matters most on that part of the screen.
3. **Breathing room at edges.** Content never touches the edge of its container; padding is consistent across cards and sections.
4. **Nested corner radius.** An inner element's radius is smaller than its container's: inner radius ≈ outer radius − padding (roughly half to two-thirds of the outer radius, e.g. 24px card → 12-16px image).
4a. **Spacing on the 8px grid.** Gaps and padding are multiples of 8 (4 for tight spots); never one-off values like 21px next to 20px.
4b. **Button padding.** Horizontal padding about twice the vertical (e.g. 12px / 24px), so buttons read as buttons, not boxes.
5. **Readable line length.** Body text stays around 45-75 characters per line (`max-width: 65ch`), even on ultrawide screens.
6. **Consistent alignment.** Forms and lists align to one left edge; labels sit above fields, not in a ragged column beside them.

## Typography

7. **One typeface** (two at most: display + text), used consistently.
8. **Few font sizes.** Use a small type scale and change size only between sections and actions, not between every label and field.

## Colour

9. **60-30-10.** Roughly 60% dominant/neutral, 30% secondary, 10% accent. The accent is reserved for the primary action and key highlights, so it stays loud.
10. **No pure black or white.** Use near-black (e.g. `#1a1a1c`-`#333335`) and off-white surfaces; pure `#000` on `#fff` is harsh.
11. **Separate light and dark palettes.** Don't reuse light-mode colours in dark mode; tune each (lighter, less saturated tints on dark; deeper shades on light). Both must pass WCAG AA contrast.
12. **Limit saturation in dark UI.** Use mid-tone accents (roughly the 200-500 range of a palette) on dark backgrounds; fully saturated colours vibrate and hurt contrast.
13. **Colour carries meaning.** Destructive actions are red, success green, warnings amber; a destructive confirm button is never styled like a normal primary button. Never rely on colour alone (add icon or text).
14. **Translucent/glass effects** need a contrast check on every background they can sit over.
14a. **Text over images** gets a gradient scrim (or solid overlay) behind it so it stays readable on any photo.
14b. **Contrast within content.** Separate title, subtitle and body by weight and colour (e.g. muted subtitle), not only size, so a card scans at a glance.

## Hierarchy and emphasis

15. **Make one thing stand out (Von Restorff).** Highlight one recommended option (e.g. the best-value plan) with contrast and a label; if everything is highlighted, nothing is.
16. **Logo once.** Don't repeat the brand name or logo as the hero headline; the headline says what the product does.
17. **Break up content.** Important features become scannable items (icon + short heading + one line), not a paragraph.
18. **Limit content in cards.** No scroll areas inside cards; truncate and link to "See more" / "Explore".

## Choices and decisions

19. **Fewer choices (Hick's law).** Show only the options people need, highlight a default, add "Other" with free text when the list can't be complete, and split long flows into steps.
20. **2-4 options: show them all.** Use radio buttons, segmented controls or toggles instead of a dropdown when there are only a few options.
21. **Chunk information (Miller's law).** Group long numbers, codes, menus and forms into small chunks (e.g. `555 123 4567`).
22. **Descriptive buttons.** Button labels say what happens ("Yes, discard", "Keep editing", "Add to cart"), never ambiguous pairs like OK / Cancel for a cancel question.
23. **Cards look clickable.** If a card does something, give it a visible action (button or chevron) that names the action.

## Mobile and navigation

24. **Thumb reach (Fitts's law).** Primary actions are large and in the lower, thumb-reachable part of the screen on phones; skip/continue controls in onboarding sit at the bottom, and onboarding can be skipped at any time.
25. **Familiar patterns (Jakob's law).** Put things where people expect them: logo top-left, search prominent, cart/account top-right, standard icons for standard actions.
26. **Bottom navigation checks:** 3-5 tabs, never more; the active tab is obvious at a glance (tint, pill, indicator bar or bold label); every tab has a text label (or the active one at least, with accessible names on all); tap targets at least 48px (44pt iOS minimum); clears the home indicator via `env(safe-area-inset-bottom)`.
27. **Order the nav (serial position).** Put the most important destinations first and last (e.g. Home first, Profile/Account last).
28. **Nav style:** default to a clean bar with tinted active state; a floating pill or dock style is fine for brand polish. Use a raised centre action button only when creating content is the app's main job.
28a. **Bottom-nav sizing** (start points, then adjust to the platform): bar height 56px (Material 2) to 80px (Material 3 with pill indicator), iOS tab bar 49pt plus the safe-area inset; icons 24px; labels 10-12px; tabs share the width equally; a centre FAB is about 56px. More than 5 destinations go into a "More" sheet, not a sixth tab.
28b. **Nav icons share one style.** All outlined (or all filled) at the same stroke and size; the active tab may switch to filled plus the accent colour to stand out.
28c. **Carousels show they scroll.** Let the next item peek past the edge (or show dots/arrows) so people know there is more.
29. **Swipe actions** on mobile list items for frequent actions (delete, favourite) instead of hiding them behind a "..." menu, **plus** a visible or keyboard-accessible alternative, since swipes are invisible to many users.

## Forms

30. **Single column** for most forms; group related fields (e.g. city / postcode) only where it reads naturally.
31. **Show the format.** Use input masks or format hints for phone numbers, dates and card numbers, with the right `inputmode` and `autocomplete`; masks must still accept pasted values.
32. **Avoid typing where possible.** Use sliders, steppers, pickers or chips for ranges and quantities, keeping a typed input available for exact values and keyboard users.
33. **Errors say where and why.** Show the error next to the field, in plain language, with the fix ("Username can't contain spaces"), not a summary at the top only.
34. **Show progress in multi-step flows** (checkout, sign-up) with a step indicator showing done / current / remaining.
35. **Icon + label in menus** for anything abstract; icons from one consistent set (same style, weight and fill).

## Review checklist (run every screen through these)

- Groups are closer inside than between (e.g. 4px inside, 24px between, on a 4/8/16/24 scale); separate sections with space, not divider lines; use few borders.
- Text contrast at least 4.5:1, large text and UI parts at least 3:1 (on white, #767676 is the lightest passing grey).
- Hit areas at least 44×44px even when the icon is 20px (pad the target, not the icon).
- Loading: nothing under about 1s, a skeleton shaped like the content above 1s.
- Errors say what happened and how to fix it, next to the field, with icon + text + colour, and keep what the user typed.
- Motion 150-300ms: ease-out to enter, ease-in to exit, reduced-motion safe.
- Dark mode: raise layers by making them lighter (e.g. base #121212 plus a 5-12% white overlay), not with shadows; never pure #000.

## Colour in practice

- One accent, reserved for the primary action and the selected state; everything else neutral. Use the brand colour on the crucial parts only, not whole bars and panels.
- A shade per state: default, pressed (darker), disabled (pale tint with muted text), so states never look the same.
- Tint big areas: large promo blocks use a light tint with an accent button, not a full-saturation fill.
- Darken accent text: link and accent-coloured text uses a darker shade of the accent so it passes contrast.
- Dark text on yellow and other light fills.
- Navigation and icon sets: at most two colours, one marking the selection.
- A second layer (dropdown, popover, sheet) is at least 2 shades or tints off its background.
- A colour scheme uses tints of related hues, not unrelated saturated colours.
- Gradients (if used): handles past the object edges so the blend is smooth; check contrast on top of them.

## Components and forms

- Inputs are boxes with a visible label above, never an underline-only field or a placeholder used as the label. Placeholders give a hint or example (search: "Artists, albums, songs…").
- Mark optional fields "(Optional)" rather than marking required ones with an unexplained asterisk.
- Size fields to their content (CVV short, address long); don't slice one value into several fields (full name, phone, date of birth stay one field).
- Password fields have a show/hide toggle.
- Radio buttons for one choice, checkboxes for several; for a large multi-select, toggle chips/tokens. Selected items must clearly stand out.
- Long option lists (countries) let people type to filter and scroll, not scroll only.
- Button hierarchy: one filled primary, secondary as outline or text; the main CTA in the accent colour and big enough to find.
- Menu and settings labels drop redundant verbs ("Order history", not "View order history").
- Homogeneous items (messages, transactions) go in a list, not a stack of separate cards; align icons and text to one edge.
- Repeat the same pattern for the same control across screens (chip, stepper, size picker look identical everywhere).
- Onboarding and multi-step flows show how many steps remain (dots or a step bar); offer social or passkey sign-in before the username/password form where it exists.
- Avoid the super-minimal look: give each list row enough context ("Episode 1", "Downloading 38%"), not bare "#1" or an unlabeled bar.

## Data and dashboards

- One number first: lead with the key metric large, the rest smaller.
- Add a comparison to every KPI ("+12% vs Oct").
- One question per chart, with a title that states the answer ("Revenue is up 12%").
- Label lines directly at their ends instead of a separate legend.
- Grey out everything except the bar or series that matters.
- Round numbers for scanning ($28.1K, 14%), full precision in a detail view.
- Summarise before detail: a score and one sentence of insight beat a wall of raw metrics and paragraphs.

## Layout and attention

- Layouts read in a Z (top-left to bottom-right): put the CTA at the end of that path.
- Show a glimpse of the next section so people know to scroll.
- Put what matters where attention already goes (selective attention); cut clutter competing with the main task (Occam's razor: simpler wins).
- Similar things look similar (same colour for all CTAs); show progress on unfinished tasks (Zeigarnik: "4,964 of 10,000 steps", continue watching).
- Design the best moment and the ending (peak-end), and fix the worst moment first (peak-load), e.g. say exactly why a payment failed.
- Frame positively ("You saved $34", "Free cancellation for 24 hours"); keep flows short so decisions are quick (Parkinson).
- Trust signals (badges, credentials, reviews) only when they are real. Urgency, scarcity and variable rewards only when true and never manipulative; these also fall under `app-legal-risk-audit` (fake urgency and dark patterns).

## Tells that make a product look AI-generated (avoid)

Purple-to-pink gradient on everything; an emoji in every heading; em dashes all over the copy; three identical feature cards (give the main feature more room); fake-deep taglines ("It's not X. It's Y."); a sparkle icon on every button (name the action, not the technology); a fake terminal hero on a product for non-developers (show the real product); invented stats ("10K+ users, 99.9% uptime") instead of specific true ones; glowing borders and buttons. Run SlopMonster and Hallmark to catch these.

## Visual style directions

Pick **one** direction per brand and record it in the brand's `/design:design-system`; don't mix them on one site. Each still has to pass every rule above.

| Style | Use for | Watch out for |
| --- | --- | --- |
| Elevated dark UI (rich dark surfaces, one vibrant accent, soft lighting) | Media, fitness, focus and premium apps | Rules 10-12: no pure black, desaturated accent, still ship a light theme |
| Bento grid (modular cards, hierarchy by size and placement) | Dashboards, feature overviews, resource hubs | Now a SaaS cliché on marketing pages; use when the content is genuinely modular, keep rule 2 (fewer boxes) |
| Claymorphism (soft 3D shapes, tactile shadows) | Friendly, playful, wellness or learning apps | Heavy imagery hurts LCP; keep shadows subtle and text contrast high |
| Liquid glass (translucent layers, blur, refraction) | Media controls, overlays, OS-native feel | Rule 14: contrast check on every background; `backdrop-filter` cost on low-end phones |
| Neo-brutalism (bold colour, heavy outlines, hard shadows) | Creator marketplaces, bold brands, campaigns | Can overwhelm admin screens; keep forms and data views calmer |
| Glassmorphism (frosted layers, blur, layered shadows) | Cards, overlays, fintech/media accents | Same as liquid glass: contrast and `backdrop-filter` cost |
| Bold gradient backgrounds (vibrant mesh or 3D gradients) | Hero sections and campaign pages | Contrast for text on top; not the default purple AI gradient |
| Expressive typography (type as the hero) | Editorial sites, studios, portfolios, landing pages | Rule 7-8 still apply; headings must stay real text, not images |

**Current web patterns** (use deliberately, not by default):
- **One orchestrated motion moment** on load or user action instead of fade-up on every section.
- **Kinetic split-letter headlines**: keep the full heading as accessible text (`aria-label` or visually hidden copy), honour `prefers-reduced-motion`.
- **Smooth/inertial scroll**: only when it serves a WebGL or scroll-driven experience; never break native scrolling, keyboard scrolling or find-in-page, and switch it off for reduced motion.
- **Explorable 3D hero**: lazy-load, provide a static fallback image, keep LCP under budget (see release performance gate).
- **Mono micro-labels and section numbering (001)**: a light editorial accent, not a replacement for clear labels.

## Copy

36. **Human language.** Connect labels and values the way a person would say them ("Only 7 left in stock", "Add to cart"), not database-style ("In stock: 7", "Cart"). Run SlopMonster on public copy as usual.
