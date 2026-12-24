# shijo-site
 
Personal portfolio of **Shijo Sylan** — Computer Science and Engineering student (Kerala, India) working on AI, full-stack development and interactive web projects.
 
**Live:** https://shijo.me/ · **GitHub:** https://github.com/shijo-hex
 
It is a hand-written static site: HTML, CSS and vanilla JavaScript, with GSAP + ScrollTrigger for the scroll animation. There is no framework, no bundler and no build step.
 
---
 
## Contents
 
1. [Highlights](#highlights)
2. [Tech stack](#tech-stack)
3. [Repository structure](#repository-structure)
4. [Page sections](#page-sections)
5. [Features in detail](#features-in-detail)
6. [Standalone pages](#standalone-pages)
7. [Run locally](#run-locally)
8. [Editing guide](#editing-guide)
9. [Deployment](#deployment)
10. [External dependencies and what happens if they fail](#external-dependencies-and-what-happens-if-they-fail)
11. [Browser storage](#browser-storage)
12. [Manual test checklist](#manual-test-checklist)
13. [Known limitations](#known-limitations)
 
---
 
## Highlights
 
- **Scroll-driven hero.** An inline-SVG blue computer is pinned and "explodes" as you scroll; a camera zoom tracks the screen and opens into the portfolio.
- **Sticky project cards**, a **pinned horizontal Journey** timeline and a **contact reveal**, all on one ScrollTrigger timeline that is meant to behave the same on phones, tablets and desktops.
- **Light / dark theme**, remembered between visits.
- **"Ask the terminal"** — a small command box (`help`, `about`, `skills`, …).
- **Live GitHub archive** with a language filter, cached for an hour.
- **Two independent mini-sites:** a personal **UPI checkout** (`/pay/`) and a playable task game, **madi.me** (`/madi/madi.html`).
- Reduced-motion users get a complete, readable document without the pinned animation.
 
## Tech stack
 
| Area | Choice |
|---|---|
| Markup / styles | HTML5, plain CSS (`style.css`), CSS custom properties for theming |
| Logic | Vanilla JavaScript (ES2022-style: `Object.hasOwn`, `AbortSignal.timeout`, optional chaining) |
| Animation | [GSAP](https://gsap.com/) **3.12.5** + **ScrollTrigger** 3.12.5, vendored in the repo root |
| Illustration | Inline SVG (hero computer) and a standalone `machine.svg` (favicon + footer) |
| Fonts | Google Fonts: Archivo Black (display), DM Sans (body), JetBrains Mono (labels) |
| QR codes | `qrcodejs` 1.0.0 from jsDelivr, **only on the payment page** |
| Hosting config | Cloudflare Workers static assets (`wrangler.jsonc`, `.assetsignore`) |
| Tooling | None — no `package.json`, linter, or automated tests |
 
## Repository structure
 
```text
shijo-site/
├── index.html          Portfolio page: semantic sections, copy, project stories, inline SVG hero
├── style.css           Design tokens, layout, responsive rules, sticky cards, dark theme
├── main.js             Theme, nav/menu, clock, progress bar, terminal, GitHub archive
├── motion.js           Intro, pinned computer sequence, project reveals, horizontal Journey, cursor feedback
├── gsap.min.js         Vendored GSAP 3.12.5
├── ScrollTrigger.min.js Vendored ScrollTrigger 3.12.5
├── machine.svg         Standalone copy of the hero illustration (favicon + footer)
├── pay/
│   └── index.html      Personal UPI checkout (self-contained)
├── madi/
│   └── madi.html       madi.me — playable task game (self-contained, no dependencies)
├── wrangler.jsonc      Cloudflare Workers static-assets config (serves the repo root)
├── .assetsignore       Allow-list of files that are actually published
├── MOTION-PROMPT.md    Written brief for the cross-screen animation behaviour
└── README.md
```
 
`pay/` and `madi/` are independent of the portfolio's CSS and JavaScript.
 
## Page sections
 
| # | Section (`id`) | Content |
|---|---|---|
| — | Header | Brand, section links, theme toggle, "Let's talk", mobile **Menu** button, scroll-progress bar |
| 00 | Hero (`#hero`) | Scroll-driven computer illustration, "Explore work" and "Get in touch" actions, live clock (IST) |
| 01 | About (`#about`) | Who Shijo is, how he thinks about explainable AI and interfaces, IEDC involvement |
| 02 | Work (`#work`) | **Brightloop** (Odoo Hackathon, team lead) · **Code Integrity** (IBM Bob 2.0) · **Echoes of Space** (NASA Space Apps 2026) · **GovTech** (civic prototype) · **Explainable MRI** (final-year research, in progress). Each has expandable "Project notes" |
| 03 | Skills (`#skills`) | Six modules: Languages · Frontend · Backend · AI & ML · Developer tools · Creative tools |
| 04 | Journey (`#journey`) | 2023 → 2027, shown as a pinned horizontal timeline |
| 05 | Community (`#community`) | IEDC, IBM Bob 2.0, NASA Space Apps, Odoo Hackathon, GDG Thiruvananthapuram, DevFest |
| 06 | Archive (`#archive`) | Live GitHub repositories with a language filter, plus static fallback links |
| 07 | Engineering (`#engineering`) | The "Ask the terminal" command box |
| 08 | Contact (`#contact`) | Email, LinkedIn, GitHub, "Support via UPI", back to top |
 
The project descriptions are written honestly: team work is labelled as team work, the MRI project is labelled *in progress*, and the diagrams are described as illustrations. The MRI prototype carries a note that it has no clinical validation.
 
## Features in detail
 
### Motion (`motion.js`)
- **Intro.** A short pixel "SHIJO.ME" cover, shown once per session. It is skipped for returning visitors in the same session, for reduced-motion users, when the URL has a hash, or when the page is already scrolled. Any click, key press or scroll dismisses it, and it removes itself after ~1.3 s.
- **Pinned computer sequence.** The hero pins for about 165% of the viewport with `scrub: 0.45`. The camera centres on the CRT screen by measuring the *rendered* SVG (not hard-coded numbers), so the zoom lines up on any screen size. Labels are rasterised to a canvas once and redrawn only when scroll progress changes.
- **Sticky project cards.** Tall cards are allowed to scroll until their last line is readable before they stack.
- **Horizontal Journey.** Vertical scroll drives a horizontal track; the pin starts only after oversized content has scrolled into view.
- **Cursor feedback** (pointer devices only). Enabled only for `(hover:hover) and (pointer:fine)` with motion allowed.
- **Robustness.** Geometry is recalculated after fonts load; pins use `invalidateOnRefresh`; `ScrollTrigger.config({ ignoreMobileResize: true })` avoids jumps from mobile address bars. If GSAP fails to load, or reduced motion is on, the canvas is hidden and the page stays a normal scrolling document.
- Native touch, wheel and keyboard scrolling are always used — there is no scroll hijacking.
 
### Interface (`main.js`)
- **Theme.** Toggles a `dark` class on `<html>`. The choice is saved under `shijo-theme`. The toggle uses `aria-pressed`.
- **Navigation.** Mobile menu with `aria-expanded`; it closes on outside click, on focus leaving the header, on `Esc` (focus returns to the button), and when the viewport grows past 760 px. The link for the section in view gets `aria-current="location"`.
- **Progress bar and clock.** A scroll-progress bar and a live Asia/Kolkata clock updated every 15 s.
- **Terminal.** Commands: `help`, `about`, `skills`, `projects`, `github`, `contact`, `whoami`, `clear`. Output is written with `textContent` (never as HTML), kept to the last 4000 characters, and announced through a `role="log"` live region. `projects` is built from the page's own project headings.
- **GitHub archive.** Fetched only when the section is near the viewport (IntersectionObserver). Requests `api.github.com/users/shijo-hex/repos?sort=updated&per_page=100` with a 6.5 s timeout, drops forks and any repo name that is not `[a-z0-9_.-]`, builds rows with DOM APIs (no `innerHTML`), and caches the response in `localStorage` for one hour. A language dropdown appears once data exists. If the request fails, the static links already in the HTML remain.
 
### Accessibility
- "Skip to work" link, semantic landmarks and heading order.
- Keyboard-operable menu, terminal, filter and project-note controls with visible focus.
- Decorative SVG and canvas are `aria-hidden`.
- `prefers-reduced-motion` is respected in both CSS and JavaScript.
- The decorative hero buttons are kept out of the focus order while hidden during the camera move.
 
## Standalone pages
 
### `/pay/` — personal UPI checkout
- Preset amounts (₹49 / ₹99 / ₹199) and a custom amount. **Valid range: ₹1 – ₹20,000**, up to two decimals; invalid input shows an error and no payment link or QR is generated for it.
- **Phones:** the main button is a real `<a href="upi://pay?...">`, so the browser/OS opens the user's UPI app. **Other devices:** a QR code encoding the same `upi://pay` link is shown.
- A copyable UPI ID with clipboard error handling, and an inline message if the QR library cannot load.
- The payee settings live at the top of the page script:
  ```js
  const upiId = "shijosylan@oksbi";
  const payeeName = "Shijo";
  const MAX_AMOUNT = 20000;
  const MIN_AMOUNT = 1;
  ```
- **No payment verification.** There is no server or gateway. The page never claims a payment succeeded; after the user returns from their UPI app it says to check that app for the result. Do not test it by sending real money.
- Needs the jsDelivr-hosted `qrcodejs` script for the QR code.
 
### `/madi/madi.html` — madi.me
A small browser game: five short tasks (bed → water → desk → focus → walk), each unlocking the next.
- Self-contained: no external scripts, drawn with inline SVG and CSS.
- Drag, tap and keyboard input; reduced-motion support.
- Progress is saved in `localStorage` (`madi-game-state-v1`) and validated on load.
- Reach it at `/madi/madi.html`. It is currently **not linked from the portfolio page**.
 
## Run locally
 
No install is needed.
 
```sh
git clone https://github.com/shijo-hex/shijo-site.git
cd shijo-site
python3 -m http.server 8000
```
 
Open http://localhost:8000. An internet connection is needed for Google Fonts, the GitHub archive and (on `/pay/`) the QR library. Serve over HTTP rather than opening the file directly, so `fetch` and storage behave like production.
 
## Editing guide
 
| To change… | Edit |
|---|---|
| Copy, projects, skills, journey, links | `index.html` |
| Colours, fonts, spacing, breakpoints, dark theme | `style.css` (`:root` and `:root.dark` tokens) |
| Terminal commands, archive behaviour, menu, theme | `main.js` |
| Animation timing, pinning, camera, cursor | `motion.js` |
| Hero illustration | the inline SVG in `index.html` **and** `machine.svg` (keep them in sync) |
| UPI ID, payee, amount limits | `pay/index.html` (top of the script) |
 
Design tokens (`style.css`):
 
| Token | Light | Dark |
|---|---|---|
| `--paper` (background) | `#fffdf6` | `#11131a` |
| `--ink` (text) | `#101120` | `#f4f0e8` |
| `--blue` | `#273eff` | `#171d45` |
| `--yellow` | `#ffd100` | `#f3ce60` |
| `--pink` | `#ff629b` | — |
 
Breakpoints used: 960 px, 760 px, 370 px, plus height queries at 699 px and 520 px.
 
Adding a **new project**: copy an existing `<article>` in `#work`, update its text and link, and add a matching illustration or reuse an existing one. The terminal's `projects` command picks it up automatically.
 
## Deployment
 
The repository is configured for **Cloudflare Workers static assets**:
 
```jsonc
// wrangler.jsonc
{ "name": "shijo-site", "compatibility_date": "2026-12-17", "assets": { "directory": "." } }
```
 
Because the asset directory is the repository root, `.assetsignore` uses an **allow-list** so that only public files are uploaded:
 
```text
index.html  style.css  main.js  motion.js  machine.svg
pay/index.html   madi/madi.html   gsap.min.js   ScrollTrigger.min.js
```
 
> **If you add a new public file (an image, font, another page), also add a matching `!path` line to `.assetsignore`, or it will not be published.** `README.md`, `MOTION-PROMPT.md` and `wrangler.jsonc` are intentionally not uploaded.
 
Deploying with Wrangler requires a Cloudflare account (`npx wrangler deploy`). No CI workflows are included. After any release, check the live site: the portfolio, `/pay/`, `/madi/madi.html`, the favicon and both vendored scripts.
 
## External dependencies and what happens if they fail
 
| Dependency | Used for | If unavailable |
|---|---|---|
| Google Fonts | Archivo Black, DM Sans, JetBrains Mono | Falls back to Arial / system fonts; layout is recalculated after fonts settle |
| GitHub REST API | Archive section | Rate limit, timeout or offline: static links stay; cached data is used for up to an hour |
| jsDelivr (`qrcodejs`) | QR on `/pay/` only | Message shown instead of a QR; UPI ID and pay link keep working |
| `gsap.min.js` / `ScrollTrigger.min.js` (local) | Scroll animation | Animation layer is skipped; page remains a normal document |
 
## Browser storage
 
| Key | Where | Purpose |
|---|---|---|
| `shijo-theme` (`localStorage`) | portfolio | `dark` / `light` |
| `shijo-repos-v2` (`localStorage`) | portfolio | Cached GitHub repos + timestamp (1 hour) |
| `shijo-intro-seen` (`sessionStorage`) | portfolio | Show the intro once per session |
| `madi-game-state-v1` (`localStorage`) | madi | Current stage and completed tasks |
 
All storage access is wrapped in `try/catch`, so the site works when storage is blocked.
 
## Manual test checklist
 
There are no automated tests. Before releasing:
 
- Fresh tab: the intro plays once, can be skipped, and does not replay on reload.
- Scroll the hero forward **and** back; jump to Work and Journey from the nav; reload with a `#hash`.
- Open and close project notes; use the skills modules; filter the archive; type `help` in the terminal.
- Toggle the theme, reload, and confirm it persists in both modes.
- Repeat with **reduced motion** enabled and with keyboard only (Tab, Enter, Esc).
- Mobile: menu open/close, narrow layouts (≥ 320 px), no horizontal scrolling, rotate the device.
- `/pay/`: presets, custom amounts (including 0, 20,001 and 3 decimals), QR, copy button — **without sending money**.
- `/madi/madi.html`: complete all five stages, reload mid-game, reset.
- Verify all external links open the right destinations.
 
## Known limitations
 
- **Madi is not linked from the portfolio.** It is only reachable by URL (`/madi/madi.html`). There is no `madi/index.html`, so `/madi/` on its own will not load the game.
- The `README`'s earlier review instructions referred to a `feature/portfolio-v2` branch; `main` currently contains the same code.
- `/pay/` cannot confirm that a payment happened, and the UPI deep link only works where the browser hands `upi://` links to an installed UPI app.
- The GitHub archive uses unauthenticated API calls (60 requests/hour per IP), so it can be rate-limited.
- The motion layer is heavy by design (pinned sequences, canvas labels); it is skipped for reduced motion and when GSAP is unavailable.
- GSAP is vendored under GreenSock's own licence terms (see the header comment in `gsap.min.js`). No licence file is included for the rest of the repository.
- `MOTION-PROMPT.md` is a working brief for the animation, not user-facing documentation.
 
---
 
© Shijo Sylan
 
