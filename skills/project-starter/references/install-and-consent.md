# Install prompt and cookie notice

Two standards for web-first apps. Both are taken from a live site where they were tested at eight screen sizes, in both themes, by keyboard and with reduced motion. Written 2027-01-02.

## Who needs what

| Project | Install page and bar | Cookie notice |
| --- | --- | --- |
| Web-first app or community where people sign in and come back | Yes | Only if it loads something non-essential |
| Website with no sign-in | No bar. Still installable, with a footer link if it is useful | Same |
| Product whose main version is a desktop or phone app | No. Link to the real app | Same |
| Shopify store | No | Shopify's own customer privacy banner, styled to match |
| Staff dashboard with its own PWA | No bar. A "Get the app" link in the staff menu, with steps that install the staff app | No |

## Install the app

Three parts. The site must already be installable (manifest, icons with a solid background, service worker).

### 1. The steps page

- A public page such as `/app`. It works signed out and without JavaScript, so the link can be shared.
- Work out the device and browser on the server and open those steps first, and keep that page out of shared caches. On a static site, do it in the browser. Every other device stays one tap away, because detection can be wrong.
- An iPad says it is a Mac. Correct it in the browser: `Macintosh` in the user agent and `navigator.maxTouchPoints > 1`.
- Show a real Install button only when the browser has fired `beforeinstallprompt`. Everywhere else show steps. Never show a button that does nothing.
  - Listen from the first script on the page, call `preventDefault()` and keep the event. Each event works once. `appinstalled` means done.
  - Reserve the button's space so a late event moves nothing.
- Browsers inside other apps (Instagram, Facebook, Discord) often can't install. Discord's can't be detected, so always show "Opened this from another app? Open it in Safari or Chrome first" with a Copy link button.
- Opened inside the installed app (`display-mode: standalone`, or `navigator.standalone` on iPhone), say it is already installed.
- Draw the browser controls in the site's own style, and use the real app icon. Drawings are easy to update and work in both themes.

### 2. The bar

One short bar for signed-in people, once per device:

> [app icon] *Name* works as an app on this device. **Not now** / **Get the app**

- Fixed at the bottom, above the tab bar on phones and in the bottom right corner from about 600px. At most 420px wide. It is not a dialog and never takes focus.
- **Shows when:** signed in, not in the installed app, not on the steps page, not in the staff area, and not answered on this device.
- **Never again** after "Not now", "Get the app", a visit to the steps page or an install. Keep the answer in a first-party cookie set by the server (about a year), because Safari can delete `localStorage` and script-set cookies after 7 days. If it can't be saved, don't ask.
- **One thing at a time:** hide it while the cookie notice, a toast or an undo message is showing. CSS `:has()` does this with no shared state.
- Add bottom padding to the page while it shows, so the footer and focused controls scroll clear of it.
- "Not now" moves focus to `<main>` without scrolling.
- Leave the steps page out of prefetch and prerender rules. Otherwise hovering a link counts as a visit and ends the bar.
- Entry is a short fade and 8px rise, only when reduced motion is not requested.

### 3. Permanent links

"Get the app" in the phone menu, the footer and the account page, so "Not now" costs nothing.

### Steps by device (checked 2026-12-31)

Labels change with each release. Check them again before a launch. Rows marked * had no wording from the browser's maker, so say "or a similar name".

| Device | Browser | Steps |
| --- | --- | --- |
| iPhone | Safari | **Share** (behind **Page Menu**, or **More** on iOS 26, in the compact layout) > **Add to Home Screen** > keep **Open as Web App** on > **Add**. Missing? **Edit Actions** at the bottom of the list |
| iPad | Safari | **Share** > **View More** (**More** on iPadOS 26) > **Add to Home Screen** > keep **Open as Web App** on > **Add** |
| iPhone, iPad | Chrome | **Share** in the address bar > **Add to Home Screen** > **Add** |
| Android | Chrome | **More** (three dots) > **Install and create shortcut** > **Install**, not **Create shortcut** |
| Android | Samsung Internet* | Menu > **Add page to** > **Home screen** |
| Android | Edge*, Firefox* | Edge: menu > **Add to phone**. Firefox: menu > **Install** |
| Windows, Mac, Linux | Chrome | **Install** icon in the address bar, or **More** > **Cast, save, and share** > **Install page as app** |
| Windows | Edge | **Settings and more** > **More tools** > **Apps** > **Install this site as an app** |
| Windows | Firefox 143+* | Web apps icon in the address bar > **Add to taskbar**. Not the Microsoft Store version |
| Mac (Sonoma or later) | Safari | **File** > **Add to Dock** > **Add** |
| Mac, Linux | Firefox | Can't install. Suggest Chrome, or Safari on a Mac |

### Counting installs (optional)

Count "opened the app", not "installed", because browsers don't report an uninstall. Store a daily number and the device type only, with no member or device id, and say so on the privacy page. Anyone can send fake counts, so treat it as an estimate.

## Cookie notice

**First choice: no notice.** A site that stores only what it needs to work, such as sign-in, doesn't need one. That covers everything kept on or read from the device: cookies, `localStorage`, IndexedDB, pixels and device IDs. List it on the privacy page. Add a notice only when something non-essential loads.

When one is needed, keep it small:

> We use cookies for sign-in and visitor stats. **Manage choices**
> [ Essential only ] [ Allow all ]

- One sentence, a text link inside it, and two buttons side by side. No heading, no wall of text, no dimmed page behind it.
- A card in the bottom right corner, at most 340px wide with 16px padding. On phones: 12px from the edges, 12px padding, still a card and not a full-width sheet. Respect the safe area.
- Name the real uses. Change "visitor stats" if the site also loads adverts or session recording.
- "Essential only" is the same size as "Allow all" and takes the same single tap. If the site serves visitors in the EU or UK, give both the same button style too, for everyone.
- Text stays 16px and every control is at least 44px to tap. Give the inline link an invisible margin instead of making the box taller.
- The details go in "Manage choices": a dialog with one switch per purpose, all off until chosen, the name of each provider and how long it keeps data, a link to the privacy page, and Save.
- Save the choice in a first-party cookie set by the server, with the date and the notice version. Ask again when a purpose or provider is added.
- The page works while it shows: it covers no button, form or tab bar, and causes no layout shift.
- A "Cookie preferences" link in the footer reopens the choices.
- Nothing non-essential loads before a yes. Withdrawing stops the service at once, deletes its first-party cookies and storage, sends the provider's opt-out signal if it has one, and reloads, because a loaded script can't be unloaded. A site can't delete cookies on the provider's own domain.
- Zaraz's or Shopify's own banner is fine if it can be styled to this. Otherwise build it.

## Done when

- [ ] On a phone and a desktop size, in both themes: the cookie notice shows first and alone, then the bar after an answer, and neither comes back after a reload.
- [ ] Signed out, in the staff area and in the installed app: no bar.
- [ ] In a fresh private window, the Network tab shows nothing non-essential before "Allow all", and nothing after "Essential only".
- [ ] The steps page opens the right device first for iPhone, iPad, Android, Windows and Mac. With JavaScript off, every device's steps can still be reached.
- [ ] Layout shift is 0 with each of them showing.
- [ ] The privacy page names the stored answers and any count.
