(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let seen = true;
  try {
    seen = sessionStorage.getItem("shijo-intro-seen") === "1";
    sessionStorage.setItem("shijo-intro-seen", "1");
  } catch {}
  const compact = matchMedia("(max-width: 760px), (pointer: coarse)");
  const intro = !seen && !reduce.matches && !compact.matches && !location.hash && scrollY === 0;
  if (intro) {
    const cover = document.createElement("div");
    cover.id = "intro";
    cover.textContent = "SHIJO.ME";
    cover.setAttribute("aria-hidden", "true");
    ["11111", "10000", "10000", "11111", "00001", "00001", "11111"].forEach(
      (row, y) =>
        [...row].forEach((bit, x) => {
          if (+bit) {
            const i = document.createElement("i");
            i.style.cssText =
              "transform:translate(" +
              (x * 10 - 24) +
              "px," +
              y * 10 +
              "px);--x:" +
              (x * 75 - 150) +
              "px;--y:" +
              (y * 65 - 180) +
              "px";
            cover.append(i);
          }
        }),
    );
    document.body.append(cover);
    const skip = () => {
      cover.remove();
      ["pointerdown", "keydown", "scroll"].forEach((e) =>
        window.removeEventListener(e, skip),
      );
    };
    ["pointerdown", "keydown", "scroll"].forEach((e) =>
      window.addEventListener(e, skip),
    );
    setTimeout(skip, 1280);
  }
  const canvas = $("canvas");
  if (!window.gsap || !window.ScrollTrigger || reduce.matches)
    if (canvas) canvas.hidden = true;
  if (!window.gsap || !window.ScrollTrigger || !canvas) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  const motion = "(prefers-reduced-motion:no-preference)";
  // Pin only after oversized content has scrolled into view.
  const pinStart = (el) => () =>
    "top+=" + Math.max(0, el.offsetHeight - innerHeight) + " top";
  ScrollTrigger.config({ ignoreMobileResize: true });
  mm.add("(prefers-reduced-motion:no-preference)", () => {
    canvas.hidden = false;
    if (!location.hash && scrollY < 5 && !compact.matches) {
      gsap.from(".machine", {
        rotate: -6,
        scale: 0.94,
        duration: 0.72,
        delay: intro ? 0.84 : 0,
        ease: "power2.out",
      });
      gsap.from(".copy>*", {
        y: 16,
        opacity: 0,
        stagger: 0.055,
        duration: 0.48,
        delay: intro ? 0.8 : 0,
      });
    }
    // Rasterize two labels once. Only redraw when scroll progress changes.
    const ctx = canvas.getContext("2d");
    canvas.width = 840;
    canvas.height = 210;
    let sampleContext;
    function sample(word) {
      if (!sampleContext) {
        const scratch = document.createElement("canvas");
        scratch.width = 840;
        scratch.height = 210;
        sampleContext = scratch.getContext("2d", { willReadFrequently: true });
      }
      const c = sampleContext;
      c.clearRect(0, 0, 840, 210);
      c.fillStyle = "white";
      c.font = "900 157px Arial,sans-serif";
      c.fillText(word, 3, 164, 820);
      const pixels = c.getImageData(0, 0, 840, 210).data,
        points = [];
      for (let y = 0; y < 210; y += stride)
        for (let x = 0; x < 840; x += stride)
          if (pixels[(840 * y + x) * 4 + 3] > 120) points.push([x, y]);
      return points;
    }
    let a, b, points;
    const stride = compact.matches ? 8 : 6;
    const message = $("#message");
    message.hidden = false;
    message.width = 840;
    message.height = 210;
    const contact = message.getContext("2d");
    function placeholder(c, word, color) {
      c.fillStyle = color;
      c.font = "900 157px Arial,sans-serif";
      c.fillText(word, 3, 164, 820);
    }
    placeholder(ctx, "HELLO.", "#fffdf6");
    placeholder(contact, "SAY HI.", "#ffd100");
    let lastGreeting = -1, lastDots = -1;
    function greet(t) {
      if (t === lastGreeting) return;
      lastGreeting = t;
      points ||= sample("SAY HI.");
      contact.clearRect(0, 0, 840, 210);
      contact.fillStyle = "#ffd100";
      points.forEach(([x, y], i) =>
        contact.fillRect(
          x + Math.sin(i) * 300 * (1 - t),
          y + Math.cos(i * 7) * 170 * (1 - t),
          5,
          5,
        ),
      );
    }
    ScrollTrigger.create({
      trigger: "#contact",
      start: "top 95%",
      end: "clamp(top 32%)",
      onEnter: (s) => greet(s.progress),
      onEnterBack: (s) => greet(s.progress),
      onUpdate: (s) => greet(s.progress),
    });
    function dots(t) {
      if (t === lastDots) return;
      lastDots = t;
      a ||= sample("HELLO.");
      b ||= sample("I’M SHIJO.");
      ctx.clearRect(0, 0, 840, 210);
      ctx.fillStyle = "#fffdf6";
      const burst = Math.sin(t * Math.PI) * 50;
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const [x, y] = a[i % a.length],
          [u, v] = b[i % b.length];
        ctx.fillRect(
          x + (u - x) * t + Math.sin(i * 27) * burst,
          y + (v - y) * t + Math.cos(i * 9) * burst,
          4.6,
          4.6,
        );
      }
    }
    ScrollTrigger.create({
      trigger: canvas,
      start: "top 80%",
      end: "top 48%",
      onEnter: (s) => dots(s.progress),
      onEnterBack: (s) => dots(s.progress),
      onUpdate: (s) => dots(s.progress),
    });
    gsap.from(".bio p,#about h2", {
      y: 33,
      opacity: 0,
      stagger: 0.12,
      scrollTrigger: {
        trigger: "#about",
        start: "top 72%",
        end: "top 14%",
        scrub: 0.4,
      },
    });
    all(".stack article").forEach((card, i, cards) => {
      if (!card.querySelector("svg")) return;
      gsap.from(card.querySelector("svg"), {
        clipPath: "inset(0 98% 0 0)",
        rotate: -5,
        scrollTrigger: {
          trigger: card,
          start: "top 94%",
          end: "top 50%",
          scrub: 0.35,
        },
      });
      if (cards[i + 1])
        gsap.to(card, {
          scale: 0.95,
          scrollTrigger: {
            trigger: cards[i + 1],
            start: "top 70%",
            end: "top 14%",
            scrub: true,
          },
        });
    });
    all(".sectionNo").forEach((el) =>
      gsap.from(el, {
        clipPath: "inset(0 100% 0 0)",
        duration: 0.65,
        scrollTrigger: { trigger: el, start: "top 94%", once: true },
      }),
    );
    gsap.from("#contact img", {
      rotate: 10,
      y: 80,
      scale: 0.75,
      scrollTrigger: {
        trigger: "#contact",
        start: "top 95%",
        end: "clamp(top 30%)",
        scrub: 0.5,
      },
    });
    gsap.from("#contact h2", {
      clipPath: "circle(0% at 0 50%)",
      scrollTrigger: {
        trigger: "#contact",
        start: "top 90%",
        end: "clamp(top 40%)",
        scrub: true,
      },
    });
    return () => {
      canvas.hidden = true;
      message.hidden = true;
    };
  });
  mm.add(motion, () => {
    const cards = all(".stack article");
    // Let a tall card scroll until its bottom is readable before stacking.
    function stack() {
      for (const card of cards) {
        card.style.setProperty(
          "--stick",
          Math.min(
            $("header").offsetHeight + 24,
            innerHeight - card.offsetHeight - 18,
          ) + "px",
        );
      }
    }
    stack();
    ScrollTrigger.addEventListener("refreshInit", stack);
    // A pin refresh can itself cause ResizeObserver notifications. Only refresh
    // on genuine size changes and coalesce disclosure/viewport changes.
    const sizes = new WeakMap();
    let refreshTimer;
    const ro = new ResizeObserver(entries => {
      let changed = false;
      for (const { target, contentRect } of entries) {
        const size = Math.round(contentRect.width) + ":" + Math.round(contentRect.height);
        if (sizes.has(target) && sizes.get(target) !== size) changed = true;
        sizes.set(target, size);
      }
      if (!changed) return;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(true), 140);
    });
    [...cards, $(".tools")].filter(Boolean).forEach(c => ro.observe(c));
    return () => {
      clearTimeout(refreshTimer);
      ro.disconnect();
      ScrollTrigger.removeEventListener("refreshInit", stack);
      cards.forEach((c) => c.style.removeProperty("--stick"));
    };
  });
  mm.add(motion, () => {
    // The screen centre sits at 46% of the SVG width and 40% of its height.
    const hero = $("#hero"),
      scene = $(".scene"),
      camera = $(".camera");
    // Measure the untransformed wrapper, never the moving layer.
    const center = () => {
      const r = scene.getBoundingClientRect(),
        h = hero.getBoundingClientRect();
      return {
        x: h.width / 2 - (r.left - h.left + r.width * 0.46),
        y:
          Math.max(0, h.height - innerHeight) +
          (Math.min(innerHeight, h.height) + $("header").offsetHeight) / 2 -
          (r.top - h.top + r.height * 0.4),
      };
    };
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero,
        start: pinStart(hero),
        end: () => compact.matches ? "+=135%" : "+=165%",
        pin: true,
        scrub: compact.matches ? 0.18 : 0.45,
        refreshPriority: 3,
        invalidateOnRefresh: true,
      },
    });
    tl.to(".grid", { yPercent: -12, duration: 0.8, force3D: true }, 0)
      .to(
        ".orbit",
        { rotation: 34, transformOrigin: "50% 50%", duration: 0.75 },
        0,
      )
      .to(
        ".bits",
        { scale: 1.45, transformOrigin: "50% 50%", duration: 0.55 },
        0,
      )
      .to(".keys", { y: 95, x: -36, duration: 0.4 }, 0.08)
      .to(
        ".shell",
        {
          x: 85,
          y: -84,
          rotation: 7,
          transformOrigin: "50% 50%",
          duration: 0.38,
        },
        0.12,
      )
      .to(".copy,.rail", { y: -65, autoAlpha: 0, duration: 0.28 }, 0.18)
      .to(
        camera,
        {
          transformOrigin: "46% 40%",
          rotationY: compact.matches ? 0 : -12,
          transformPerspective: 1150,
          rotation: -5,
          x: () => center().x,
          y: () => center().y,
          scale: 1.45,
          force3D: true,
          duration: 0.33,
        },
        0.34,
      )
      .to(
        camera,
        {
          scale: () =>
            Math.max(
              5.7,
              (innerWidth * (compact.matches ? 2.4 : 3.15)) / scene.offsetWidth,
              (innerHeight * (compact.matches ? 2.9 : 4.1)) / scene.offsetHeight,
            ),
          rotationY: 0,
          duration: 0.33,
          ease: "power2.in",
        },
        0.67,
      )
      .to(".face", { opacity: 0, duration: 0.15 }, 0.75)
      .fromTo(
        "#iris",
        { clipPath: "circle(0% at 50% 50%)" },
        { clipPath: "circle(78% at 50% 50%)", duration: 0.14 },
        0.86,
      );
    // GSAP autoAlpha hides the buttons from keyboard and pointer input as
    // the copy exits. Avoid resetting the entire scroll position on focus.
  });
  mm.add(motion, () => {
    const journey = $("#journey"),
      track = $(".track"),
      years = $(".years"),
      cards = all(".track>div");
    journey.classList.add("horizontal");
    const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const buttons = cards.map((card, i) => {
      const button = document.createElement("button");
      button.textContent = card.querySelector("h3").textContent;
      button.onclick = () =>
        scrollTo({
          top:
            scroll.start +
            Math.min(distance(), card.offsetLeft - cards[0].offsetLeft),
          behavior: "smooth",
        });
      years.append(button);
      return button;
    });
    let geometry;
    function measure() {
      const first = cards[0].offsetLeft;
      geometry = { width: track.clientWidth, distance: distance(),
        cards: cards.map(card => ({ left: card.offsetLeft - first, width: card.clientWidth, path: card.querySelector("path") })) };
    }
    measure();
    function draw(t) {
      cards.forEach((card, i) => {
        const item = geometry.cards[i];
        const x = item.left - geometry.distance * t;
        const active =
          x < geometry.width * 0.9 && x > -item.width * 0.65;
        card.classList.toggle("active", active);
        buttons[i].classList.toggle("active", active);
        item.path.style.strokeDashoffset = Math.max(
          0,
          Math.min(1, (x / geometry.width - 0.54) * 2.5),
        );
      });
    }
    const scroll = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: journey,
        start: pinStart(journey),
        end: () => "+=" + distance(),
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (s) => draw(s.progress),
        onRefresh: (s) => { measure(); draw(s.progress); },
      },
    }).scrollTrigger;
    draw(scroll.progress);
    return () => {
      years.replaceChildren();
      journey.classList.remove("horizontal");
      cards.forEach((c) => {
        c.classList.remove("active");
        c.querySelector("path").style.strokeDashoffset = "";
      });
    };
  });
  mm.add(
    "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    () => {
      const ring = document.createElement("i");
      ring.id = "ring";
      ring.hidden = true;
      ring.setAttribute("aria-hidden", "true");
      document.body.append(ring);
      let point = null, frame = 0;
      function render() {
        frame = 0;
        if (!point) return;
        const { x, y } = point;
        ring.hidden = false;
        ring.style.transform = "translate3d(" + x + "px," + y + "px,0)";
        const target = document.elementFromPoint(x, y);
        ring.classList.toggle("over", !!target?.closest("a,summary,button,select,input"));
      }
      function schedule() {
        if (point && !frame) frame = requestAnimationFrame(render);
      }
      const follow = e => {
        if (e.pointerType !== "mouse") return;
        point = { x: e.clientX, y: e.clientY };
        schedule();
      };
      const reset = () => {
        point = null;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        ring.hidden = true;
        ring.classList.remove("over");
      };
      document.addEventListener("pointermove", follow, { passive: true });
      document.addEventListener("pointerleave", reset);
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("blur", reset);
      document.addEventListener("visibilitychange", reset);
      return () => {
        reset();
        ring.remove();
        document.removeEventListener("pointermove", follow);
        document.removeEventListener("pointerleave", reset);
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("blur", reset);
        document.removeEventListener("visibilitychange", reset);
      };
    },
  );
  // Calculate trigger offsets in document order after all pin spacers exist.
  ScrollTrigger.sort();
  // Only restore an initial deep link if the visitor hasn't interacted.
  const initialHash = location.hash;
  let interacted = false;
  const onInteraction = () => { interacted = true; };
  const events = ["pointerdown", "touchstart", "wheel", "keydown"];
  events.forEach(e => window.addEventListener(e, onInteraction, { passive: true, once: true }));
  (document.fonts?.ready || Promise.resolve()).then(() => {
    ScrollTrigger.refresh();
    if (!interacted && initialHash && location.hash === initialHash) {
      document.getElementById(initialHash.slice(1))?.scrollIntoView();
    }
    events.forEach(e => window.removeEventListener(e, onInteraction));
  });
})();
