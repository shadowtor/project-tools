# UI and motion

Choose **one** component system, **one** icon set and **one** motion library per frontend. Reskin through theme tokens and CSS variables first. Places to look for ideas and spot assets are in `inspiration.md`.

## Component system

| System | Use it for | Notes |
| --- | --- | --- |
| **Tailwind + shadcn/ui** (Radix) | Default for React: Next.js apps, portals, admin, Tauri webviews | Source is copied into the repo, so it restyles fully to the brand. Kibo UI adds bigger pieces |
| **Tailwind + daisyUI** | Default for Astro and straightforward sites | No React needed |
| **Mantine** | Data-heavy internal tools that need many ready-made components | Don't mix with shadcn |
| **Medusa UI** | Medusa admin extensions | Match the host admin |
| **App Bridge + Polaris web components** | Shopify embedded apps | Match the Shopify admin; no second design system |
| **Semi Design** (`@douyinfe/semi-ui`, MIT) | Alternative to shadcn for React admin and portal UIs that want a complete, consistent design system out of the box: thousands of design tokens, dark mode, 10+ languages with RTL, a Figma kit | Spike one page first and record the result: Next.js App Router/SSR and React 19 support are unconfirmed, and keyboard support is partial |
| **Astryx** (`meta/astryx`, MIT) | Option for account/admin-heavy React 19 apps | Needs StyleX; check it is out of beta |

## Icons

Lucide with shadcn (it is what shadcn's components import). Font Awesome where a project already uses it or needs brand logos. **Iconoir** (MIT, 1,671 icons; React, React Native, Vue and CSS) is the backup when Lucide lacks an icon the project needs or its style doesn't suit the brand; switch the whole set rather than mixing. Phosphor (MIT) is a third option.

## Motion

- CSS and native view transitions first; search `modern-web-guidance` before adding a library.
- **Anime.js** is the default library. **Motion** when React layout or exit animation is the need. **GSAP** for scroll-driven timelines (all plugins are now free, including commercially).
- Respect `prefers-reduced-motion`, and protect LCP and CLS.

## Charts

Chart.js (`react-chartjs-2` in React) with accessible labels and a text or table equivalent. D3 modules only for something Chart.js can't draw.

## Layout rule of thumb

Mobile: 4 columns, 16 px margins, bottom navigation. Tablet: 8 columns, list beside detail, side rail. Web: 12 columns with a maximum text width. Set breakpoints where the layout breaks, not by device.
