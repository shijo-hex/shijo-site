const active = () =>
  game && !paused && document.body.classList.contains("live");
let secretKeys = "", logoTaps = 0, logoTime = 0;
app.onclick = (e) => {
  if (e.target.closest("h1, header strong")) {
    const now = Date.now();
    logoTaps = now - logoTime < 650 ? logoTaps + 1 : 1;
    logoTime = now;
    if (logoTaps >= 3) {
      logoTaps = 0;
      const value = window.prompt("System input");
      if (value?.trim().toLowerCase() === "madi") unlockDeveloper();
    }
  }
  let b = e.target.closest("button");
  if (b && !b.disabled) action(b.dataset.act);
};
addEventListener("keydown", (e) => {
  let k = e.key.toLowerCase();
  if (e.target.tagName === "INPUT" && k !== "escape") return;
  if (!e.repeat && /^[a-z]$/.test(k)) {
    secretKeys = (secretKeys + k).slice(-4);
    if (secretKeys === "madi") { unlockDeveloper(); secretKeys = ""; }
  }
  if (!active()) {
    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      e.preventDefault();
      let opts = [
          ...app.querySelectorAll(
            (paused ? ".overlay " : "") + "button:not(:disabled)",
          ),
        ],
        idx = opts.indexOf(document.activeElement);
      let dy = state === "LEVEL_SELECT" ? (innerWidth <= 740 ? 3 : 5) : 1;
      let delta = { arrowleft: -1, arrowright: 1, arrowup: -dy, arrowdown: dy }[
        k
      ];
      opts[idx === -1 ? 0 : (idx + delta + opts.length) % opts.length]?.focus();
    } else if (!e.repeat && (k === "escape" || (k === "p" && paused))) goBack();
    return;
  }
  if (["arrowleft", "arrowright", "a", "d", " "].includes(k))
    e.preventDefault();
  if (e.repeat) return;
  enable();
  if (k === " ") {
    if (e.target.tagName === "BUTTON") e.target.click();
    else game.launch();
  }
  if (["arrowleft", "arrowright", "a", "d"].includes(k)) held.add(k);
  if (k === "escape" || k === "p") pause();
  if (k === "r") action("restart");
  if (k === "m" && e.shiftKey) action("mute");
  if (k === "f") action("full");
});
addEventListener("keyup", (e) => held.delete(e.key.toLowerCase()));
app.onpointerdown = (e) => {
  if (!active() || !e.isPrimary || e.target.closest("header, .speed-control, button")) return;
  enable();
  canvas.focus({ preventScroll: true });
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    start: game.goal,
    moved: false,
  };
  app.setPointerCapture(e.pointerId);
};
app.onpointermove = (e) => {
  if (!active() || !e.isPrimary) return;
  if (e.pointerType === "mouse" && e.target.closest("header, .speed-control, button")) return;
  const r = canvas.getBoundingClientRect();
  if (
    drag &&
    e.pointerId === drag.id &&
    Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5
  )
    drag.moved = true;
  if (e.pointerType === "mouse")
    game.move(((e.clientX - r.left) * game.W) / r.width);
  else if (drag && e.pointerId === drag.id)
    game.move(drag.start + (((e.clientX - drag.x) * game.W) / r.width) * 1.16);
};
app.onpointerup = (e) => {
  if (drag?.id === e.pointerId) {
    if (active() && !drag.moved) game.launch();
    drag = null;
  }
};
app.onpointercancel = app.onlostpointercapture = (e) => {
  if (drag?.id === e.pointerId) drag = null;
};
function interrupt() {
  if (active()) pause();
  hush();
}
addEventListener("blur", interrupt);
addEventListener("pagehide", interrupt);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) interrupt();
});
addEventListener("resize", resize);
screen.orientation?.addEventListener("change", interrupt);
home();
