# Master prompt for Shijo's portfolio

Work in shijo-hex/shijo-site on feature/portfolio-v2. Use the existing desktop experience at 1440 × 900 as the animation reference. Record its key frames before changing anything. Implement and test the following in the working site. Preserve the artwork, typography, content, theme, links, navigation, archive, terminal, /pay/ and /madi/madi.html. Keep the static Cloudflare Workers setup and leave main untouched.

## One timeline across screens

Use the same GSAP and ScrollTrigger timeline on phones, tablets, laptops, desktops and ultrawide displays in both orientations. Equal scroll progress must produce the same animation phase, layer order, easing and direction. Allow text to wrap and artwork to reframe for the available space. Never disable pinning, replace the sequence with a fade or skip a scene based on width, height, orientation or touch input.

- Keep the intro and pin the computer sequence for 165% of the viewport with scrub 0.45. Preserve the desktop grid, orbit, floating labels, title exit, keyboard and shell separation, screen zoom, face fade and “Hello World” reveal in order. Reverse naturally when scrolling up.
- Measure the actual rendered SVG. Track the CRT centre through the zoom using a separate camera wrapper. Preserve the initial 1.45× zoom and scale the final zoom from 5.7× upward as needed to cover the viewport. Avoid stretching the SVG or clipping the opening text on short screens.
- Keep text reveals, sticky project cards, skills, the pinned horizontal Journey and the contact reveal. Let tall cards scroll far enough to read their last line. Calculate horizontal travel from rendered widths so the last year is visible before release.
- Use native touch, wheel and keyboard scrolling. Only mouse-specific cursor feedback may depend on a fine pointer. Respect reduced motion with a complete readable layout. Provide a usable fallback if scripts fail.
- Recalculate geometry after fonts load, rotation, viewport changes and expanding content. Avoid duplicate triggers, layout jumps, horizontal page overflow and scroll traps. Keep animation dependencies local and included in the Workers asset allowlist.

## Acceptance checks

Compare progress at 0%, 25%, 50%, 70% and 100% with desktop. Test forward and reverse on 320 × 568, 360 × 800, 390 × 844, 430 × 932, 844 × 390, 768 × 1024, 1024 × 768, 1366 × 650, 1440 × 900, 1920 × 1080 and ultrawide. Check rotation mid-scroll, anchor navigation, expandable content and reduced motion. Verify the monitor centres within 5 CSS pixels at 70%, the final milestone is reachable, and the footer fully reveals. Report measured results, distinguishing browser emulation from physical device checks. Share the verified branch preview and commit. Do not merge or publish to production.
