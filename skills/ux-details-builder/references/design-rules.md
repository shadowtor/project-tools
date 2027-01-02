# Design rules

One checklist for designing, building and reviewing UI. Each rule is a default, not a law: break it only for a stated reason, recorded in the review. Accessibility always wins: no rule justifies removing a keyboard path, a visible label, focus styles or sufficient contrast.

**How to use it**
- **Design / build:** follow the rules for the areas you're touching.
- **Review:** walk every row for each screen at the responsive sizes, in light and dark mode. Report only failures, as `ID | where (screen or file:line) | fix`, and list any rule you deliberately broke with its reason.
- **When:** D = design, B = build (implementation detail), R = review-only check. "All" = all three.

## Layout and spacing

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| L1 | Space makes groups | Gaps inside a group are clearly smaller than between groups (e.g. 4-8px inside, 24-48px between) | All |
| L2 | One spacing scale | Every gap and padding is on the 4/8px scale (4, 8, 16, 24, 32, 48); no one-off values like 21px | All |
| L3 | Divide with space, not lines | Sections are separated by spacing; dividers and borders are rare | All |
| L4 | Fewer boxes | Not every item is a card or bordered box; a surface (card, tint, shadow) marks only what matters most | All |
| L5 | Breathing room | Content never touches its container edge; padding is consistent across cards and sections | All |
| L6 | Nested radius | Inner radius ≈ outer radius − padding (e.g. 24px card → 12-16px image) | D, B |
| L7 | Button padding | Horizontal padding ≈ 2× vertical (e.g. 12px / 24px) | D, B |
| L8 | Line length | Body text 45-75 characters per line (`max-width: ~65ch`), including on ultrawide | All |
| L9 | One alignment edge | Text, icons and form fields align to one left edge; no ragged columns | All |
| L10 | Glimpse of the next section | The fold shows the top of the next section so people know to scroll | D, R |
| L11 | Z-pattern | Key content flows top-left to bottom-right, with the CTA at the end of that path | D, R |

## Typography

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| T1 | One typeface | One family (two at most: display + text), used consistently | All |
| T2 | Few font sizes | A small type scale; size changes only between sections and actions, not between every label and field | All |
| T3 | Contrast within content | Title, subtitle and body differ by weight and colour, not only size | All |

## Colour

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| C1 | 60-30-10 | ≈60% neutral, 30% secondary, 10% accent | D, R |
| C2 | One accent, for action | The accent marks the primary action and selected state only; brand colour on crucial parts, not whole bars and panels | All |
| C3 | Text contrast | Body text ≥ 4.5:1, large text and UI parts ≥ 3:1 in both themes (on white, #767676 is the lightest passing grey) | All |
| C4 | No pure black or white | Surfaces are near-black (e.g. #121212-#333335) and off-white, never #000 / #fff pairs | All |
| C5 | Separate light and dark palettes | Dark mode has its own tuned tints, not inverted light-mode colours | D, B |
| C6 | Limit saturation on dark | Accents on dark backgrounds use mid-tones (≈200-500 of the palette) | D, B |
| C7 | Dark-mode elevation | Raised layers are lighter (e.g. base #121212 + 5-12% white overlay), not shadow-only | All |
| C8 | Layers stand apart | A dropdown, popover or sheet is ≥ 2 shades/tints off its background | All |
| C9 | A shade per state | Default, pressed (darker) and disabled (pale tint, muted text) all look different | All |
| C10 | Tint big areas | Large promo blocks use a light tint with an accent button, not a full-saturation fill | D, R |
| C11 | Darken accent text | Accent-coloured text and links use a darker shade that passes contrast | All |
| C12 | Dark text on light fills | Yellow and other light fills carry dark text | All |
| C13 | Colour carries meaning | Destructive = red, success = green, warning = amber; a destructive confirm never looks like a normal primary | All |
| C14 | Never colour alone | States and errors use colour + icon + words | All |
| C15 | Two colours in nav and icon sets | At most two colours, one marking the selection | All |
| C16 | Related palette | The scheme is tints of related hues, not unrelated saturated colours | D |
| C17 | Text over images | Images behind text have a scrim or overlay; text passes contrast on any photo | All |
| C18 | Glass and translucency | Contrast is checked on every background it can sit over; `backdrop-filter` is acceptable on low-end phones | All |
| C19 | Gradients done right | If used: handles extend past the object edges for a smooth blend; text on top passes contrast | D, B |

## Hierarchy and content

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| H1 | One thing stands out | One recommended option or primary element is highlighted; not everything is | All |
| H2 | Headline says what it does | The hero states what the product does ("Send invoices from your phone in 30 seconds"); the logo isn't repeated as the headline | D, R |
| H3 | Break up content | Features are scannable items (icon + short heading + one line), not paragraphs | All |
| H4 | Uneven feature emphasis | The main feature gets more room than the rest, not three identical cards | D, R |
| H5 | Limit content in cards | No scroll areas inside cards; long content truncates with "See more" | All |
| H6 | List, not cards, for like items | Homogeneous items (messages, transactions) sit in a list | All |
| H7 | Not too minimal | Rows carry enough context ("Episode 1", "Downloading 38%"), not bare "#1" or unlabeled bars | All |
| H8 | Summary before detail | A score or key fact with one line of insight comes before raw metrics and long text | All |
| H9 | Cards look clickable | A card that does something has a visible, named action (button or chevron) | All |
| H10 | Consistent patterns | The same control looks the same on every screen (chips, steppers, size pickers) | All |

## Choices and buttons

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| X1 | Fewer choices (Hick) | Only the needed options are shown, with a default; long flows are split into steps | All |
| X2 | Show 2-4 options | Few options use radios, segmented controls or toggles, not a dropdown | All |
| X3 | Radio vs checkbox vs chips | Radios for one choice, checkboxes for several, toggle chips for a large multi-select | All |
| X4 | Selected items pop | The selected state is obvious at a glance | All |
| X5 | Long lists are searchable | Long option lists (countries) allow typing to filter as well as scrolling | All |
| X6 | Chunk information (Miller) | Long numbers, codes and menus are grouped (e.g. `555 123 4567`); about 7 items per group | All |
| X7 | Descriptive buttons | Labels say what happens ("Create my account", "Yes, discard"), never "Submit" or OK / Cancel for a cancel question | All |
| X8 | Button hierarchy | One filled primary; secondary is outline or text; the main CTA is in the accent and big enough to find | All |
| X9 | Label verbs | Menu and settings labels drop redundant verbs ("Order history", not "View order history") | All |
| X10 | Icon + label | Abstract menu items have an icon and a label; icons come from one set (same style, weight, fill) | All |

## Mobile and navigation

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| N1 | Thumb reach (Fitts) | Primary actions are large and in the lower part of the screen on phones | All |
| N2 | Hit areas | Every tap target ≥ 44×44px (48dp Android), even with a 20px icon | All |
| N3 | Familiar patterns (Jakob) | Logo top-left, search prominent, account/cart top-right, standard icons for standard actions | All |
| N4 | Bottom nav: 3-5 tabs | Never more than 5; extra destinations go in a "More" sheet | All |
| N5 | Bottom nav: active tab obvious | Active tab marked by tint, pill, bar or bold label; all tabs labelled or named for screen readers | All |
| N6 | Bottom nav: sizing | Bar 56-80px (iOS 49pt) plus safe-area inset; icons 24px; labels 10-12px; equal widths; centre FAB ≈ 56px | D, B |
| N7 | Bottom nav: order | Most important first and last (Home first, Profile/Account last) | D |
| N8 | Bottom nav: style | Clean bar with tinted active state by default; floating pill or dock for polish; a raised centre action only when creating is the main job | D |
| N9 | Nav icons match | All outlined or all filled at one stroke and size; active may switch to filled + accent | All |
| N10 | Carousels show they scroll | The next item peeks past the edge, or dots/arrows show | All |
| N11 | Swipe actions + alternative | Frequent list actions support swipe and a visible or keyboard alternative | B, R |
| N12 | Safe areas | Content clears notches and the home indicator (`env(safe-area-inset-*)`) | B, R |
| N13 | Onboarding | Shows how many steps remain, can be skipped at any time, with continue/skip at the bottom | All |

## Forms

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| F1 | Single column | Forms are one column; related fields share a row only when natural (city / postcode) | All |
| F2 | Boxed inputs, label above | Inputs are boxes with a visible label above, not underline-only | All |
| F3 | Placeholder isn't the label | Placeholders hold a hint or example only; search placeholders say what can be found | All |
| F4 | Mark optional fields | "(Optional)" on optional fields, not an unexplained asterisk | All |
| F5 | Size fields to content | Field width matches expected input (CVV short, address long) | All |
| F6 | Don't slice fields | Full name, phone and date of birth are each one field | All |
| F7 | Show the format | Masks or hints for phone, date and card, with the right `inputmode` and `autocomplete`; paste still works | B, R |
| F8 | Avoid typing | Sliders, steppers, pickers or chips for ranges and quantities, with a typed fallback | All |
| F9 | Show password | Password fields have a show/hide toggle | All |
| F10 | Errors: where, why, fix | Error next to the field, plain language with the fix, icon + text + colour, user input kept | All |
| F11 | Progress in multi-step flows | A step bar shows done / current / remaining | All |
| F12 | Quick sign-in first | Social or passkey sign-in appears before the username/password form where offered | D, R |

## Data and dashboards

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| D1 | One number first | The key metric is large; others are smaller | All |
| D2 | Add a comparison | Each KPI shows change ("+12% vs Oct") | All |
| D3 | One question per chart | Each chart answers one question; its title states the answer ("Revenue is up 12%") | All |
| D4 | Label lines directly | Series are labelled at their line ends, not in a separate legend | All |
| D5 | Fewer colours | Everything is grey except the series or bar that matters | All |
| D6 | Round for scanning | Overviews show rounded values ($28.1K, 14%); detail views show full precision | All |
| D7 | Tabular numbers | Changing numbers and columns use tabular figures | B |
| D8 | Text equivalent | Every chart has accessible labels and a table or text alternative | B, R |
| D9 | Restructure tables on phones | A phone table is not the desktop table shrunk (6 columns at 15px with sideways scroll fails); it becomes stacked rows or cards with 16px+ text and no horizontal scroll | All |
| D10 | Rank columns by use | Keep identity (who or what), value (the number people compare) and state (status); the rest move to a second line, a detail view or a column chooser. Columns are cut by importance, not by position (the last ones) | D |
| D11 | Two lines per row | Each phone row has two lines: name left, amount right, state and secondary info below; the key fields are never half off-screen; the row is one 44px+ tap target to its detail | All |
| D12 | Same data, same order | Sorting, filtering and search keep working on the phone layout; numbers stay right-aligned with tabular figures; empty, loading (skeleton rows) and error states exist | B, R |

## Motion and loading

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| M1 | Timing and easing | Most transitions 150-300ms; ease-out to enter, ease-in to exit | All |
| M2 | Reduced motion | Every animation honours `prefers-reduced-motion` | B, R |
| M3 | Loading states | Nothing for waits under ≈1s; a skeleton shaped like the content above 1s; no layout shift | All |
| M4 | One motion moment | One orchestrated animation on load or action, not fade-up on every section | D, R |
| M5 | Animation checked visually | Animations reviewed from recorded frames at phone and desktop sizes | R |

## Behaviour and attention

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| A1 | Selective attention / Occam | Nothing competes with the main task; the simpler of two working designs wins | All |
| A2 | Similarity | Things that do the same thing look the same (same colour for all CTAs) | All |
| A3 | Progress on unfinished tasks (Zeigarnik) | Incomplete tasks show progress ("4,964 of 10,000 steps", continue watching) | D |
| A4 | Peak-end | The flow has a clear high point and a smooth ending | D, R |
| A5 | Fix the worst moment (peak-load) | The worst step explains itself (e.g. exactly why a payment failed) | All |
| A6 | Positive framing | Benefits framed positively ("You saved $34", "Free cancellation for 24 hours") | All |
| A7 | Keep flows short (Parkinson) | No needless steps or waits in task flows | D, R |
| A8 | Honest persuasion | Trust badges, reviews, urgency, scarcity and rewards are real and true, never manipulative (also checked by `app-legal-risk-audit`) | All |
| A9 | Small cookie notice | None if only essential cookies and device storage are used; otherwise a small corner card with one sentence, two same-size buttons (same style too if the site serves the EU or UK) and "Manage choices", covering no control (`project-starter` `install-and-consent.md`) | All |
| A10 | Install prompt (web-first apps with sign-in) | Signed-in people see one "Get the app" bar per device, never together with the cookie notice or a toast; permanent links remain (same file) | All |

## Copy and AI tells

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| P1 | Human language | Labels read like speech ("Only 7 left in stock", "Add to cart"), not database fields | All |
| P2 | Say what it does | No fake-deep taglines ("It's not X. It's Y.") | All |
| P3 | Real numbers only | No invented stats ("10K+ users, 99.9% uptime"); use specific true ones or none | All |
| P4 | Copy passes SlopMonster | No em-dash pile-ups or other AI writing tells | R |
| S1 | No default AI gradient | No purple-to-pink gradient on everything | All |
| S2 | No emoji headings | No emoji in every heading | All |
| S3 | No sparkle buttons | Buttons name the action, not the technology; no sparkle on every button | All |
| S4 | Show the real product | No fake terminal hero on a product for non-developers | All |
| S5 | No glow | No glowing borders and buttons | All |
| S6 | Passes Hallmark | `/hallmark` reports no open issues | R |

## Shop, product and checkout pages

Drawn from ecommerce UX research summaries (Baymard-style findings seen in short-form videos, so secondary: confirm against the original study before quoting any figure). Use these on stores, product pages, pricing pages and checkouts.

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| E1 | Guest checkout first | A shopper can pay without creating an account; sign-in is offered, not required | All |
| E2 | Total and steps up front | The full cost (shipping, tax) and the number of checkout steps are visible before the last step | All |
| E3 | Gallery shows what each image is | Product galleries use thumbnails or labels, not bare dots; the sole, back and scale shots are findable | All |
| E4 | Search is a visible field | On stores with more than a few categories, search is an input in the header, not only an icon | All |
| E5 | Size and fit are answerable | Scale is shown in photos or text; size guides use the shopper's own units; the size picker is visible before Add to bag | All |
| E6 | Delivery as a date | Delivery shows an expected date or a clear cost, not only a range of days | All |
| E7 | Outcome before specs | Product and pricing pages lead with what it does for the buyer; the spec table sits below and is short or jumpable | All |
| E8 | Honest pricing | Plan tables don't use a decoy plan nobody should buy; every option is a real choice | All |

## Polish details

Seen in a short-form video of 17 polish tips to give Claude before publishing (read from on-screen slides, so secondary). Cheap to check on every UI review.

| ID | Rule | Passes when | When |
| --- | --- | --- | --- |
| Q1 | Fewer alignment lines | Text, images and buttons share a small set of left edges; no stray one-off indents | All |
| Q2 | Share previews set | Every page has meta tags and a preview image so links look right when shared | All |
| Q3 | Smooth motion | Animation and video run at 24 fps or more; nothing looks choppy | All |
| Q4 | One hue per shade set | Tints and shades of a colour keep the same hue, not drifting toward grey or another colour | All |
| Q5 | Buttons on one line | Button labels don't wrap; long labels shrink or the button grows instead | All |
| Q6 | Eased gradients | Fades and gradients over images or text have no visible hard line; use eased stops | All |
| Q7 | Slashed zeros in code | Code and access codes use a font whose zero is slashed or dotted, so 0 and O can't be mixed up | All |
| Q8 | Overlapping fades fade as a group | Elements that overlap fade together as one group, so the overlap doesn't flash brighter | All |
| Q9 | Active row doesn't jump | Highlighting a row or tab doesn't shift its neighbours sideways | All |
| Q10 | Use the design system | New UI uses the project's tokens and components, not one-off values | All |
| Q11 | Keep the focus ring | Keyboard focus is always visible; never `outline: none` without a replacement | All |
| Q12 | Nothing scrolls sideways | No horizontal scroll at any width in the viewport matrix, so the page doesn't wiggle on phones | All |
| Q13 | No thin small text | Small text uses a regular weight or heavier; thin strokes vanish at small sizes | All |
| Q14 | Urgency in words | Warnings and errors say what's wrong in words, not only red, because not everyone can see red | All |
| Q15 | Full screens in svh | Full-height sections use `svh` (or `dvh`), not `100vh`, so the mobile address bar doesn't move the layout | All |
| Q16 | Tint shadows | Shadows on coloured surfaces are tinted from the surface colour; grey shadows look dirty | All |
| Q17 | Hang the quote marks | Opening quote marks hang outside the text block so every line starts on the same edge | All |

## Visual style directions

Pick **one** direction per brand and record it in the brand's `/design:design-system`; don't mix them on one site. Every direction still has to pass the table above.

| Style | Use for | Watch out for |
| --- | --- | --- |
| Elevated dark UI (rich dark surfaces, one vibrant accent, soft lighting) | Media, fitness, focus and premium apps | C4-C7; still ship a light theme |
| Bento grid (modular cards, hierarchy by size and placement) | Dashboards, feature overviews, resource hubs | A SaaS cliché on marketing pages; use only for genuinely modular content (L4) |
| Claymorphism (soft 3D shapes, tactile shadows) | Friendly, playful, wellness or learning apps | Heavy imagery hurts LCP; keep shadows subtle and contrast high |
| Liquid glass / glassmorphism (translucent layers, blur) | Media controls, overlays, fintech accents | C18; `backdrop-filter` cost on low-end phones |
| Neo-brutalism (bold colour, heavy outlines, hard shadows) | Creator marketplaces, bold brands, campaigns | Can overwhelm admin screens; keep forms and data views calmer |
| Bold gradient backgrounds (vibrant mesh or 3D gradients) | Hero sections and campaign pages | C17/C19 contrast; not the S1 default |
| Expressive typography (type as the hero) | Editorial sites, studios, portfolios, landing pages | T1-T2; headings stay real text |

**Current web patterns** (use deliberately, not by default):
- **Kinetic split-letter headlines:** keep the full heading as accessible text; honour reduced motion.
- **Smooth/inertial scroll:** only for WebGL or scroll-driven experiences; never break native, keyboard or find-in-page scrolling; off for reduced motion.
- **Explorable 3D hero (e.g. Spline):** lazy-load, static fallback image, LCP within budget.
- **Mono micro-labels and section numbering (001):** a light editorial accent, not a replacement for clear labels.
