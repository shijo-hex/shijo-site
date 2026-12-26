const tiles = new Map();
function tile(b, locked) {
  let { w, h, code, hp } = b,
    key = [w, h, code, hp, locked].join("/");
  if (tiles.has(key)) return tiles.get(key);
  let el = document.createElement("canvas");
  el.width = Math.ceil(w * 2);
  el.height = h * 2;
  let c = el.getContext("2d");
  c.scale(2, 2);
  let rect = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  let color = locked
    ? "#969696"
    : code === 404 || code === 302
      ? white
      : code === 200
        ? "#fff27a"
        : yellow;
  rect(4, 0, w - 8, h, color);
  rect(0, 4, w, h - 8, color);
  let x = 0,
    y = 0;
  c.fillStyle = black;
  c.font = Math.min(h * 0.96, w * 0.55) + "px Pixel,monospace";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(code, w / 2, h * 0.5);
  rect(x + 4, y + 4, 3, 3, black);
  rect(x + w - 7, y + h - 7, 3, 3, black);

  if (code === 403 || code === 500) {
    for (let i = 0; i < hp; i++)
      rect(x + w / 2 + i * 7 - hp * 3.5, y + h - 5, 5, 3, black);
    if (hp < (code === 500 ? 3 : 2)) {
      c.strokeStyle = black;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 6, y);
      c.lineTo(x + 11, y + 9);
      c.lineTo(x + 6, y + 14);
      c.lineTo(x + 11, y + h - 3);
      c.stroke();
    }
  }
  if (locked) {
    for (let i = 0; i < w - 5; i += 8) rect(x + i + 2, y + h - 5, 4, 4, black);
    rect(x + 3, y + h * 0.4, 6, 9, black);
  }

  if (tiles.size > 150) tiles.clear();
  tiles.set(key, el);
  return el;
}
document.fonts?.ready.then(() => tiles.clear());
const yellow = "#ffeb32",
  black = "#101010",
  white = "#fff";
const patchIcons = {
  EXTEND: [0, 10, 31, 10, 0],
  SLOW: [17, 10, 4, 10, 4],
  FORK: [17, 17, 10, 4, 4],
  SHIELD: [31, 17, 17, 10, 4],
  "+1 UP": [4, 4, 31, 4, 4],
  ROOT: [4, 14, 21, 4, 4],
  "2X": [17, 10, 4, 10, 17],
  CATCH: [4, 4, 17, 17, 31],
};
function render(g, c) {
  const W = g.W,
    H = g.H,
    px = W === 600 ? 1.16 : 1;
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const text = (s, x, y, size, col) => {
    c.font = size + "px Pixel, monospace";
    c.fillStyle = col;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(s, x, y);
  };
  function cut(x, y, w, h, color) {
    rect(x + 4, y, w - 8, h, color);
    rect(x, y + 4, w, h - 8, color);
  }
  rect(0, 0, W, H, "#0d0d0d");
  for (let i = 0; i < 32; i++)
    rect((i * 327 + 12) % W, (i * 169 + 31) % H, 3, 3, "#656565");
  for (let i = 0; i < H; i += 22) {
    rect(0, i, 6, 12, white);
    rect(W - 6, i + 11, 6, 12, white);
  }
  for (let b of g.bricks) {
    if (b.hp) c.drawImage(tile(b, g.locked(b)), Math.round(b.x), b.y, b.w, b.h);
    if (b.flash > 0 && !reduced) {
      c.globalAlpha = 0.64;
      cut(b.x, b.y, b.w, b.h, white);
      c.globalAlpha = 1;
    }
  }
  if (!reduced) {
    for (let p of g.particles) rect(p.x, p.y, 5, 5, p.dx > 0 ? yellow : white);
    for (let q of g.fx)
      text("+" + q.pts, q.x, q.y + 27 * (q.t - 0.46), 23, white);
  }
  for (let p of g.drops) {
    let x = limit(p.x, 48, W - 48);
    cut(x - 46, p.y - 14, 92, 28, yellow);
    text(p.name, x + 10, p.y, 20, black);
    let rows = patchIcons[p.name];
    rows.forEach((bits, j) => {
      for (let i = 0; i < 5; i++)
        if (bits & (16 >> i))
          rect(x - 41 + 3 * i, p.y - 7 + j * 3, 3, 3, black);
    });
  }
  if (g.root || g.bonus)
    for (let x = 0; x < W; x += 20) rect(x, H - 7, 15, 5, yellow);
  for (let b of g.balls) {
    if (!reduced && !b.stuck)
      b.trail.forEach((q, i) => {
        let s = 7 - i;
        rect(q.x - s / 2, q.y - s / 2, s, s, "#ffffffac");
      });
    let r = g.r;
    cut(b.x - r, b.y - r, r * 2, r * 2, white);
  }
  cut(g.x - g.pw / 2, g.py, g.pw, g.flash && !reduced ? 14 : 18, yellow);
  for (let off of [-1, 1])
    rect(g.x + off * (g.pw / 2 - 8), g.py + 5, 2, 7, black);
  let status = Object.keys(g.effects)
    .map((k) => k + " " + Math.ceil(g.effects[k]))
    .join("   ");
  if (g.haste) status += "  429!";
  if (g.combo >= 4) status += "  ×" + combo(g.combo);
  if (status)
    text(status, W / 2, 18, Math.min(24, W / (status.length * 0.6)), yellow);
  let msg =
    g.phase === "LIFE_LOST"
      ? g.lives === 1
        ? "Critical system warning"
        : "Packet lost"
      : g.balls.some((b) => b.stuck)
        ? (g.endless && g.config.boss ? "Challenge wave!  " : "") +
          "Tap or press SPACE to launch"
        : g.noteTime > 0
          ? g.notice
          : "";
  if (msg) text(msg, W / 2, g.py - 66, 25 * px, white);
  if (g.lives === 1) {
    rect(W - 48, 9, 28, 17, yellow);
    rect(W - 42, 12, 3, 4, black);
    rect(W - 33, 12, 3, 4, black);
    rect(W - 39, 19, 9, 2, black);
    rect(W - 41, 21, 2, 2, black);
    rect(W - 30, 21, 2, 2, black);
  }
}
