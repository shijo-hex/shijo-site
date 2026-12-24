# Shijo Sylan · portfolio v2

A static personal site for [shijo.me](https://shijo.me/). The blue computer illustration opens into the portfolio as you scroll. Use Explore work to go directly to the projects.

## Local preview

```sh
git clone --branch feature/portfolio-v2 https://github.com/shijo-hex/shijo-site.git
cd shijo-site
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). No npm install or build step is needed. Network access enables Google Fonts and the public GitHub archive.

## Editing

See the [cross-screen animation prompt](MOTION-PROMPT.md) for the motion requirements.

- Edit the semantic sections, project stories and links in `index.html`. The animated hero is inline SVG. Keep the standalone `machine.svg` used by the footer and favicon in sync with illustration edits.
- Adjust color tokens, layout, mobile styles and sticky project cards in `style.css`.
- `main.js` handles the clock, theme, navigation, simulated command list and language filter. The archive fetches up to 100 recent public repositories, excludes forks and caches responses for an hour. Static links remain available offline.
- `motion.js` uses local GSAP and ScrollTrigger 3.12.5 scripts. It coordinates the intro, exploded computer, camera movement, particle labels, project reveals, horizontal journey and cursor feedback. Native scrolling remains available. Reduced motion or blocked animation scripts leave a readable document.
- The diagrams are illustrations. Project notes describe team work and label planned research.
- `pay/index.html` and `madi/madi.html` are independent. The UPI page launches a payment request and does not confirm settlement.

## Review and release

Check the intro in a fresh tab, scroll in both directions, jump to Work and Journey, expand project notes and skills, filter the archive and use help in the terminal. Repeat with reduced motion and keyboard navigation. Check mobile navigation, narrow layouts and the payment QR without sending money.

This branch is for review. After approval, merge the reviewed changes into the repository's publishing branch and publish the repository root through the existing static host. Preserve the custom domain, payment and mini-game paths. Verify the live links and assets after publishing.
