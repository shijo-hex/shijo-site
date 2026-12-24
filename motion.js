(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let seen = true;
  try {
    seen = sessionStorage.getItem("shijo-intro-seen") === "1";
    sessionStorage.setItem("shijo-intro-seen", "1");
  } catch {}
  const intro = !seen && !reduce.matches && !location.hash && scrollY === 0;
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
    canvas.hidden = true;
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion:no-preference)", () => {
    canvas.hidden = false;
    if (!location.hash && scrollY < 5) {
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
    function sample(word) {
      ctx.clearRect(0, 0, 840, 210);
      ctx.fillStyle = "white";
      ctx.font = "900 157px Arial,sans-serif";
      ctx.fillText(word, 3, 164, 820);
      const pixels = ctx.getImageData(0, 0, 840, 210).data,
        points = [];
      for (let y = 0; y < 210; y += 6)
        for (let x = 0; x < 840; x += 6)
          if (pixels[(840 * y + x) * 4 + 3] > 120) points.push([x, y]);
      return points;
    }
    const a = sample("HELLO."),
      b = sample("I’M SHIJO.");
    const message = $("#message");
    message.hidden = false;
    message.width = 840;
    message.height = 210;
    const contact = message.getContext("2d"),
      points = sample("SAY HI.");
    function greet(t) {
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
    greet(0);
    ScrollTrigger.create({
      trigger: "#contact",
      start: "top 95%",
      end: "top 32%",
      onUpdate: (s) => greet(s.progress),
    });
    function dots(t) {
      ctx.clearRect(0, 0, 840, 210);
      ctx.fillStyle = "#fffdf6";
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const [x, y] = a[i % a.length],
          [u, v] = b[i % b.length],
          burst = Math.sin(t * Math.PI) * 50;
        ctx.fillRect(
          x + (u - x) * t + Math.sin(i * 27) * burst,
          y + (v - y) * t + Math.cos(i * 9) * burst,
          4.6,
          4.6,
        );
      }
    }
    dots(0);
    ScrollTrigger.create({
      trigger: canvas,
      start: "top 80%",
      end: "top 48%",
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
    all("article").forEach((card, i, cards) => {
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
        end: "top 30%",
        scrub: 0.5,
      },
    });
    gsap.from("#contact h2", {
      clipPath: "circle(0% at 0 50%)",
      scrollTrigger: {
        trigger: "#contact",
        start: "top 90%",
        end: "top 40%",
        scrub: true,
      },
    });
    return () => {
      canvas.hidden = true;
      message.hidden = true;
    };
  });
  mm.add(
    "(min-width: 1000px) and (min-height: 760px) and (prefers-reduced-motion:no-preference)",
    () => {
      const ro = new ResizeObserver((entries) => {
        for (const { target } of entries)
          target.classList.toggle(
            "compact",
            target.offsetHeight < innerHeight - 125,
          );
        ScrollTrigger.refresh(true);
      });
      all("article").forEach((a) => ro.observe(a));
      return () => {
        ro.disconnect();
        all("article").forEach((a) => a.classList.remove("compact"));
      };
    },
  );
  mm.add(
    "(min-width: 961px) and (min-height: 700px) and (prefers-reduced-motion:no-preference)",
    () => {
      // The screen centre sits at 46% of the SVG width and 40% of its height.
      const hero = $("#hero"),
        scene = $(".scene");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=165%",
          pin: true,
          scrub: 0.45,
          refreshPriority: 3,
          invalidateOnRefresh: true,
        },
      });
      tl.to(".grid", { yPercent: -12, duration: 0.8 }, 0)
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
          scene,
          {
            transformOrigin: "46% 40%",
            rotationY: -12,
            transformPerspective: 1150,
            rotation: -5,
            x: () =>
              innerWidth * 0.5 - (scene.offsetLeft + scene.offsetWidth * 0.46),
            y: () => scene.offsetHeight * 0.1,
            scale: 1.45,
            duration: 0.33,
          },
          0.34,
        )
        .to(
          scene,
          { scale: 5.7, rotationY: 0, duration: 0.33, ease: "power2.in" },
          0.67,
        )
        .to(".face", { opacity: 0, duration: 0.15 }, 0.75)
        .fromTo(
          "#iris",
          { clipPath: "circle(0% at 50% 50%)" },
          { clipPath: "circle(78% at 50% 50%)", duration: 0.14 },
          0.86,
        );
      // Prevent invisible buttons receiving focus during the camera move.
      const onFocus = () => {
        if (tl.progress() > 0.25) {
          scrollTo(0, 0);
          tl.progress(0);
        }
      };
      hero.addEventListener("focusin", onFocus);
      return () => hero.removeEventListener("focusin", onFocus);
    },
  );
  mm.add("(max-width:960px) and (prefers-reduced-motion:no-preference)", () => {
    gsap.to(".bits", {
      scale: 1.14,
      transformOrigin: "50% 50%",
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    gsap.to(".keys", {
      y: 48,
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  });
  mm.add(
    "(min-width: 961px) and (min-height: 740px) and (prefers-reduced-motion:no-preference)",
    () => {
      const journey = $("#journey"),
        track = $(".track"),
        years = $(".years"),
        cards = all(".track>div");
      journey.classList.add("horizontal");
      if (journey.offsetHeight > innerHeight) {
        journey.classList.remove("horizontal");
        return;
      }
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
      function draw(t) {
        cards.forEach((card, i) => {
          const x = card.offsetLeft - cards[0].offsetLeft - distance() * t;
          const active =
            x < track.clientWidth * 0.9 && x > -card.clientWidth * 0.65;
          card.classList.toggle("active", active);
          buttons[i].classList.toggle("active", active);
          card.querySelector("path").style.strokeDashoffset = Math.max(
            0,
            Math.min(1, (x / track.clientWidth - 0.54) * 2.5),
          );
        });
      }
      const scroll = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: journey,
          start: "top top",
          end: () => "+=" + distance(),
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (s) => draw(s.progress),
          onRefresh: (s) => draw(s.progress),
        },
      }).scrollTrigger;
      draw(0);
      return () => {
        years.replaceChildren();
        journey.classList.remove("horizontal");
        cards.forEach((c) => {
          c.classList.remove("active");
          c.querySelector("path").style.strokeDashoffset = "";
        });
      };
    },
  );
  mm.add(
    "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    () => {
      const ring = document.createElement("i");
      ring.id = "ring";
      ring.hidden = true;
      document.body.append(ring);
      const follow = (e) => {
        ring.hidden = false;
        ring.style.transform =
          "translate(" + e.clientX + "px," + e.clientY + "px)";
        ring.classList.toggle("over", !!e.target.closest("a,summary,button"));
      };
      const reset = () => {
        ring.hidden = true;
      };
      document.addEventListener("pointermove", follow);
      document.addEventListener("pointerleave", reset);
      const buttons = all(".btn");
      function pull(e) {
        const r = this.getBoundingClientRect();
        this.style.transform =
          "translate(" +
          (e.clientX - r.left - r.width / 2) * 0.09 +
          "px," +
          (e.clientY - r.top - r.height / 2) * 0.14 +
          "px)";
      }
      function clear() {
        this.style.transform = "";
      }
      buttons.forEach((b) => {
        b.onpointermove = pull;
        b.onpointerleave = clear;
      });
      return () => {
        buttons.forEach((b) => {
          b.onpointermove = b.onpointerleave = null;
          clear.call(b);
        });
        ring.remove();
        document.removeEventListener("pointermove", follow);
        document.removeEventListener("pointerleave", reset);
      };
    },
  );
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh();
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  });
})();
