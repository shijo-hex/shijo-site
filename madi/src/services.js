const KEY = "madi_block_breaker_v1";
let temporary = false,
  audio,
  bus;
function read() {
  const clean = {
    version: 1,
    levels: [],
    unlocked: 1,
    ranks: [],
    name: "YOU",
    sound: true,
    speed: 1,
    endless: 0,
    bonus: false,
    bonusLevels: 0,
  };
  try {
    let o = JSON.parse(localStorage.getItem(KEY));
    if (!o || typeof o !== "object") return clean;
    const valid = (x) =>
        Number.isFinite(x) && x >= 0 && x <= Number.MAX_SAFE_INTEGER,
      initials = (x) => typeof x === "string" && /^[A-Z0-9]{1,5}$/.test(x);
    if (initials(o.name)) clean.name = o.name;
    if (typeof o.sound === "boolean") clean.sound = o.sound;
    if ([0.5, 1, 2].includes(o.speed)) clean.speed = o.speed;
    if (valid(o.endless)) clean.endless = o.endless;
    clean.bonus = o.bonus === true;
    if (valid(o.bonusLevels)) clean.bonusLevels = Math.min(3, Math.floor(o.bonusLevels));
    if (Array.isArray(o.levels))
      for (let v of o.levels.slice(0, 5)) {
        if (
          !v ||
          ![1, 2, 3].includes(v.stars) ||
          !valid(v.score) ||
          !valid(v.time)
        )
          break;
        clean.levels.push({ stars: v.stars, score: v.score, time: v.time });
      }
    clean.unlocked = Math.min(5, clean.levels.length + 1);
    if (Array.isArray(o.ranks))
      clean.ranks = o.ranks
        .filter(
          (r) =>
            r &&
            initials(r.name) &&
            valid(r.score) &&
            typeof r.mode === "string" &&
            /^(Endless|Level [0-9]{2})$/.test(r.mode),
        )
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);
  } catch {
    temporary = true;
  }
  return clean;
}
let save = read();
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    temporary = false;
  } catch {
    temporary = true;
  }
}
function record(g) {
  let n = g.config.id,
    prev = save.levels[n - 1],
    won = g.phase !== "GAME_OVER",
    best = g.endless ? save.endless : prev?.score || 0;
  if (g.endless) save.endless = Math.max(save.endless, g.score);
  else if (won && g.bonus) {
    save.bonusLevels = Math.max(save.bonusLevels, n - 10);
  } else if (won) {
    save.levels[n - 1] = {
      stars: Math.max(g.stars, prev?.stars || 0),
      time: Math.min(g.time, prev?.time ?? Infinity),
      score: Math.max(g.score, best),
    };
    save.unlocked = Math.min(5, save.levels.length + 1);
  }
  let mode = g.endless ? "Endless" : "Level " + pad(n);
  best = Math.max(
    best,
    ...save.ranks.filter((r) => r.mode === mode).map((r) => r.score),
  );
  if (g.score > 0) save.ranks.push({ mode, name: save.name, score: g.score });
  save.ranks.sort((a, b) => b.score - a.score);
  save.ranks.length = Math.min(10, save.ranks.length);
  persist();
  return g.score > best;
}
function enable() {
  if (!save.sound || document.hidden) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      bus = audio.createGain();
      bus.gain.value = 0.24;
      bus.connect(audio.destination);
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
const tones = {
  menu: 350,
  yes: 510,
  launch: 685,
  bounce: 245,
  wall: 160,
  hit: 122,
  break: 440,
  combo: 790,
  patch: 1010,
  lost: 215,
  win: 630,
  over: 165,
  record: 850,
};
let lastBeep = -1;
// Soft, short sine tones keep repeated collisions comfortable.
function beep(k) {
  if (!audio || !save.sound || document.hidden || !tones[k]) return;
  const t = audio.currentTime;
  const frequent = ["hit", "wall", "break", "bounce"].includes(k);
  if (frequent && t - lastBeep < 0.045) return;
  if (frequent) lastBeep = t;
  const osc = audio.createOscillator(), vol = audio.createGain();
  const durations = { hit: 0.055, wall: 0.035, break: 0.10, bounce: 0.065 };
  const duration = durations[k] || 0.16;
  const peak = frequent ? 0.065 : 0.09;
  osc.type = k === "break" ? "triangle" : "sine";
  const pitch = { hit: 330, wall: 220, break: 660, bounce: 440 }[k] || tones[k];
  osc.frequency.setValueAtTime(pitch, t);
  osc.frequency.exponentialRampToValueAtTime(pitch * (k === "break" ? 1.12 : 0.96), t + duration);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.exponentialRampToValueAtTime(peak, t + 0.008);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(vol); vol.connect(bus);
  osc.start(t); osc.stop(t + duration + 0.01);
  osc.onended = () => { osc.disconnect(); vol.disconnect(); };
}
function hush() {
  stopMusic();
  if (audio) {
    bus.disconnect();
    bus = audio.createGain();
    bus.gain.value = 0.24;
    bus.connect(audio.destination);
    audio.suspend().catch(() => {});
  }
}
