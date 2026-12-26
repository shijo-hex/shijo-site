(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const nav = $("nav"),
    menu = $("#menu"),
    theme = $("#theme");
  function night(on) {
    document.documentElement.classList.toggle("dark", on);
    theme.setAttribute("aria-pressed", on);
    theme.textContent = on ? "☀︎" : "☾";
  }
  try {
    night(localStorage.getItem("shijo-theme") === "dark");
  } catch {}
  theme.onclick = () => {
    night(!document.documentElement.classList.contains("dark"));
    try {
      localStorage.setItem(
        "shijo-theme",
        theme.ariaPressed === "true" ? "dark" : "light",
      );
    } catch {}
  };
  function expand(on) {
    nav.classList.toggle("open", on);
    menu.setAttribute("aria-expanded", on);
    menu.textContent = on ? "Close" : "Menu";
    if (on) nav.querySelector("a").focus();
  }
  menu.onclick = () => expand(!nav.classList.contains("open"));
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) expand(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!e.target.closest("header")) expand(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      expand(false);
      menu.focus();
    }
  });
  matchMedia("(min-width:761px)").onchange = () => expand(false);
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });
  const tick = () => {
    $("time").textContent = clock.format(new Date()) + " IST";
  };
  tick();
  setInterval(tick, 15000);
  const links = all("nav a"),
    sections = links.map((a) => $(a.hash)),
    bar = $("#progress");
  let progressFrame = 0;
  function progress() {
    progressFrame = 0;
    const height = innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - height);
    const activeIndex = sections.findIndex(section => {
      if (!section) return false;
      const rect = section.getBoundingClientRect();
      return rect.top <= height * 0.48 && rect.bottom > height * 0.48;
    });
    bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, scrollY / max)) + ")";
    links.forEach((a, i) => {
      if (i === activeIndex) {
        if (!a.hasAttribute("aria-current")) a.setAttribute("aria-current", "location");
      } else if (a.hasAttribute("aria-current")) a.removeAttribute("aria-current");
    });
  }
  function scheduleProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(progress);
  }
  window.addEventListener("scroll", scheduleProgress, { passive: true });
  window.addEventListener("resize", scheduleProgress, { passive: true });
  progress();
  const log = $("pre"),
    input = $("input");
  const commands = {
    help: "about · skills · projects · github · contact · clear",
    about:
      "Shijo Sylan, CSE student in Kerala. I build software and explore explainable AI.",
    skills: "Python, JavaScript, React, Node.js, SQL and more. See My toolkit.",
    projects: all("article h3")
      .map((h) => h.textContent)
      .join(" / "),
    github: "https://github.com/shijo-hex",
    contact: "shijosylan@gmail.com",
    whoami: "Shijo Sylan",
  };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const key = input.value.trim().toLowerCase();
    if (!key) return;
    log.textContent =
      key === "clear"
        ? ""
        : (
            log.textContent +
            "\n› " +
            key +
            "\n" +
            (Object.hasOwn(commands, key)
              ? commands[key]
              : "Unknown command. Try help.")
          ).slice(-4000);
    log.scrollTop = log.scrollHeight;
    input.value = "";
    input.focus();
  };
  const list = $("#repos"),
    select = $("select");
  async function archive() {
    let cache;
    try {
      cache = JSON.parse(localStorage.getItem("shijo-repos-v2"));
    } catch {}
    let data = cache?.data;
    if (!Array.isArray(data) || !Number.isFinite(cache?.time) || Date.now() - cache.time > 3600000) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6500);
        let response;
        try {
          response = await fetch(
            "https://api.github.com/users/shijo-hex/repos?sort=updated&per_page=100",
            { signal: controller.signal },
          );
        } finally {
          clearTimeout(timer);
        }
        if (!response.ok) throw Error();
        data = await response.json();
        localStorage.setItem(
          "shijo-repos-v2",
          JSON.stringify({ data, time: Date.now() }),
        );
      } catch {}
    }
    if (!Array.isArray(data) || !data.length) return;
    const repos = data.filter(r => r && typeof r.name === "string" && /^[a-z0-9_.-]+$/i.test(r.name) && !r.fork);
    if (!repos.length) return;
    for (const lang of new Set(repos.map((r) => r.language).filter(Boolean)))
      select.add(new Option(lang, lang));
    $("label").hidden = false;
    function render() {
      list.replaceChildren();
      for (const r of repos.filter(
        (r) => !select.value || r.language === select.value,
      )) {
        const a = document.createElement("a"),
          info = document.createElement("div"),
          meta = document.createElement("small"),
          title = document.createElement("b");
        a.className = "row";
        a.href = "https://github.com/shijo-hex/" + encodeURIComponent(r.name);
        title.textContent = r.name;
        info.append(title);
        if (r.description) {
          const desc = document.createElement("p");
          desc.textContent = r.description;
          info.append(desc);
        }
        meta.textContent =
          (r.language || "Repository") +
          " / " +
          (typeof r.updated_at === "string" ? r.updated_at.slice(0, 10) : "—") +
          " ↗";
        a.append(info, meta);
        list.append(a);
      }
      window.ScrollTrigger?.refresh(true);
      scheduleProgress();
    }
    select.onchange = render;
    render();
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          archive();
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(list);
  } else archive();
})();
