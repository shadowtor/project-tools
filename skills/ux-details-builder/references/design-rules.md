# Design rules

Rules to follow when designing UI and to check during every UI review. Each one is a default, not a law: break it only for a stated reason. Report a violation as `rule | where (file:line or screen) | fix`.

Accessibility always wins: a rule never justifies removing a keyboard path, a visible label, focus styles or sufficient contrast.

## Layout and spacing

1. **Space makes groups.** Related items sit close; separate groups get clearly more space (e.g. 8-16px inside a group, 32-48px between groups). Use one spacing scale (4/8px based) everywhere.
2. **Fewer boxes.** Don't wrap every item in a border or card; let spacing and type create structure. Add a surface (card, tint, shadow) only to the one thing that matters most on that part of the screen.
3. **Breathing room at edges.** Content never touches the edge of its container; padding is consistent across cards and sections.
4. **Nested corner radius.** An inner element's radius is smaller than its container's: inner radius ≈ outer radius − padding.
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
29. **Swipe actions** on mobile list items for frequent actions (delete, favourite) instead of hiding them behind a "..." menu, **plus** a visible or keyboard-accessible alternative, since swipes are invisible to many users.

## Forms

30. **Single column** for most forms; group related fields (e.g. city / postcode) only where it reads naturally.
31. **Show the format.** Use input masks or format hints for phone numbers, dates and card numbers, with the right `inputmode` and `autocomplete`; masks must still accept pasted values.
32. **Avoid typing where possible.** Use sliders, steppers, pickers or chips for ranges and quantities, keeping a typed input available for exact values and keyboard users.
33. **Errors say where and why.** Show the error next to the field, in plain language, with the fix ("Username can't contain spaces"), not a summary at the top only.
34. **Show progress in multi-step flows** (checkout, sign-up) with a step indicator showing done / current / remaining.
35. **Icon + label in menus** for anything abstract; icons from one consistent set (same style, weight and fill).

## Copy

36. **Human language.** Connect labels and values the way a person would say them ("Only 7 left in stock", "Add to cart"), not database-style ("In stock: 7", "Cart"). Run SlopMonster on public copy as usual.
