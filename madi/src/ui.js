const $ = (q) => document.querySelector(q),
  app = $("#app"),
  pad = (x, n = 2) => String(x).padStart(n, "0"),
  timeStr = (s) => pad(Math.floor(s / 60)) + ":" + pad(Math.floor(s % 60));
let reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
let state = "BOOT",
  page = 0,
  game = null,
  paused = false,
  frame = 0,
  last = 0,
  acc = 0,
  canvas,
  ctx,
  intro = true,
  held = new Set(),
  drag = null,
  origin = "MAIN_MENU",
  newBest = false,
  developer = false;
const btn = (id, label, cl = "", title = "") =>
  '<button data-act="' +
  id +
  '" class="' +
  cl +
  '" ' +
  (title ? 'aria-label="' + title + '" title="' + title + '"' : "") +
  ">" +
  label +
  "</button>";
const flat = (id, label, title = "") => btn(id, label, "flat", title);
const back = flat("back", "← Back").replace(
  'class="flat"',
  'class="flat back"',
);
const stars = (n) =>
  '<div class="rating" aria-label="' +
  n +
  ' of 3 stars">' +
  [1, 2, 3]
    .map((i) =>
      icon("star", i > n).replace(
        'class="icon',
        'style="animation-delay:' + i * 0.15 + 's" class="icon',
      ),
    )
    .join("") +
  "</div>";
const stats = (obj) =>
  '<div class="stats">' +
  Object.entries(obj)
    .map(([k, v]) => "<div>" + k + "<span>" + v + "</span></div>")
    .join("") +
  "</div>";
const panel = (title, html, close = "back") =>
  '<section class="panel" role="dialog" aria-label="' +
  title +
  '"><div class="titlebar">' +
  title +
  flat(close, "×", "Close") +
  '</div><div class="content">' +
  html +
  "</div></section>";
const portfolio =
  '<a href="' +
  (location.protocol === "file:" ? "https://shijo.me/" : "../#work") +
  '">← Portfolio</a>';
function head(play = false, home = false) {
  return (
    '<header><div class="dots" aria-hidden="true"><i></i><i></i><i></i></div><strong>madi.me</strong>' +
    (play
      ? flat(
          "mute",
          icon(save.sound ? "sound" : "mute"),
          save.sound ? "Mute" : "Unmute",
        ) +
        (document.fullscreenEnabled
          ? flat("full", icon("full"), "Toggle fullscreen")
          : "") +
        flat("pause", icon("pause"), "Pause")
      : home
        ? "<nav>" +
          flat("mode", "Game") +
          flat("levels", "Levels") +
          flat("rank", "Leaderboard") +
          flat("about", "About") +
          "</nav>"
        : "") +
    "</header>"
  );
}
function focusMain() {
  let target = $(".overlay") || $("main") || canvas;
  if (target) target.focus({ preventScroll: true });
}
function resetInput() {
  held.clear();
  drag = null;
  acc = 0;
  last = 0;
  cancelAnimationFrame(frame);
}
function view(name, html, cl = "") {
  resetInput();
  state = name;
  let home = name === "MAIN_MENU";
  if (paused) {
    $(".overlay")?.remove();
    $(".frame").inert = true;
    app.insertAdjacentHTML(
      "beforeend",
      '<div tabindex="-1" class="overlay">' + html + "</div>",
    );
  } else {
    document.body.className = home && intro ? "intro" : "";
    intro = false;
    app.innerHTML =
      '<div class="frame">' +
      head(false, home) +
      '<main tabindex="-1" class="' +
      cl +
      '">' +
      html +
      '</main></div><div class="foot">' +
      portfolio +
      flat("help", "How to play") +
      flat("settings", "Settings") +
      "</div>" +
      (temporary ? "<small>Session only · Storage unavailable</small>" : "");
  }
  focusMain();
}
function home() {
  paused = false;
  game = null;
  origin = "MAIN_MENU";
  view(
    "MAIN_MENU",
    '<div><h1 aria-label="MADI registered">' +
      [..."MADI"]
        .map(
          (ch, i) =>
            '<span style="animation-delay:' +
            (i * 0.08 + 0.22) +
            's">' +
            ch +
            "</span>",
        )
        .join("") +
      '<sup>®</sup></h1><h2 class="highlight">404: BLOCK BREAKER</h2><p>Break the bugs. Clear the system.</p></div>' +
      mascot() +
      '<div class="actions">' +
      btn("mode", icon("play") + " Play Game", "dark") +
      btn("levels", "Levels") +
      '</div><div class="checker"></div>',
    "home",
  );
}
function modes() {
  view(
    "MODE_SELECT",
    back +
      '<h2>Select Mode</h2><div class="cards">' +
      btn(
        "levels",
        icon("flag") + "Campaign<small>5 Levels</small>",
        "yellow",
      ) +

      btn("rank", icon("cup") + "Leaderboard<small>Best Scores</small>") +
      (save.bonus ? btn("bonus", "Secret levels<small>3 bonus stages</small>") : "") +
      "</div>",
  );
}
function levels() {
  let grid = "";
  for (let n = 1; n <= 5; n++) {
    let data = save.levels[n - 1],
      lock = n > save.unlocked;
    let label =
      "Level " +
      pad(n) +
      " · " +
      designs[n - 1][0] +
      (lock
        ? " · Locked"
        : data
          ? " · " +
            data.stars +
            " stars · " +
            data.score +
            " points · " +
            timeStr(data.time)
          : " · Play");
    grid +=
      '<button title="' +
      label +
      '" aria-label="' +
      label +
      '" style="animation-delay:' +
      ((n - 1) % 5) * 0.025 +
      's" ' +
      (lock ? "disabled" : 'data-act="level-' + n + '"') +
      ' class="' +
      (!data && !lock ? "yellow" : "") +
      '">' +
      pad(n) +
      (data ? stars(data.stars) : icon(lock ? "lock" : "play")) +
      "</button>";
  }
  view(
    "LEVEL_SELECT",
    back +
      '<h2>Campaign</h2><p class="caption">' +
      "5 stages · Client and server errors" +
      '</p><div class="levels">' + grid + '</div>' +
      (save.bonus ? btn("bonus", "Secret levels", "yellow") : save.levels.length >= 5 ? btn("support", "Unlock 3 secret levels", "dark") : ""),
  );
}
function ranking() {
  view(
    "LEADERBOARD",
    panel(
      "LOCAL SCORES",
      "<small>On this device · Endless best " +
        pad(save.endless, 6) +
        "</small>" +
        (save.ranks.length
          ? "<table><thead><tr><th>Rank</th><th>Player</th><th>Mode</th><th>Score</th></tr></thead><tbody>" +
            save.ranks
              .map(
                (r, i) =>
                  "<tr><td>" +
                  (i + 1) +
                  "</td><td>" +
                  r.name +
                  "</td><td>" +
                  r.mode +
                  "</td><td>" +
                  pad(r.score, 6) +
                  "</td></tr>",
              )
              .join("") +
            "</tbody></table>"
          : "<h3>No scores yet.</h3><p>Be the first to debug the system.</p>") +
        btn("home", "Main Menu", "dark"),
      "home",
    ),
  );
}
function settings() {
  view(
    "SETTINGS",
    panel(
      "SETTINGS",
      btn(
        "mute",
        icon(save.sound ? "sound" : "mute") +
          " Sound " +
          (save.sound ? "on" : "off"),
      ) +
        '<label>Player initials<input maxlength="5" value="' +
        save.name +
        '" autocomplete="off"></label>' +
        btn("apply", "Save settings", "yellow") +
        (paused ? "" : flat("clear", "Reset progress")),
    ),
  );
}
function help() {
  view(
    "HOW_TO_PLAY",
    panel(
      "HOW TO PLAY",
      '<p class="info">Move the yellow debugger with your mouse, A / D, arrow keys or a horizontal drag anywhere in the arena. Tap, click or press Space to launch the packet. Bounce off the edges of the paddle to aim.</p><p class="info">404 clears in one hit. 403 takes two and 500 takes three. 302 redirects, 429 speeds up, 503 unlocks when bright, 502 blasts nearby blocks and 200 drops a patch. Catch patches with the paddle.</p><p class="info">Clear every block. Consecutive breaks multiply points until a paddle hit. Earn two stars with at most one loss, three with no losses within the target.</p><small>P pause · R retry · Shift+M sound · F fullscreen</small>' +
        btn("back", "Got it", "yellow"),
    ),
  );
}
function start(n = 1, endless = false, bonus = false) {
  if (bonus ? (!save.bonus || n < 11 || n > 13 || n > 11 + save.bonusLevels) : !endless && (n < 1 || n > save.unlocked || !Number.isInteger(n))) return;
  resetInput();
  paused = false;
  game = new Game(n, endless, innerWidth < innerHeight, beep);
  game.bonus = bonus;
  game.rate = save.speed;
  game.root = developer;
  playMusic("calm");
  state = "READY";
  document.body.className = "live";
  app.innerHTML =
    '<div class="frame">' +
    head(true) +
    '<div class="hud"><span id="score"></span><span id="level"></span><span id="lives"></span></div><div class="speed-control" role="group" aria-label="Game speed">' + [0.5, 1, 2].map(v => '<button data-act="speed-' + v + '" aria-pressed="' + (save.speed === v) + '">' + (v === 0.5 ? ".5" : v) + '×</button>').join("") + '</div><canvas tabindex="0" aria-label="Block Breaker. Move with arrows or drag. Space or tap to launch. P to pause."></canvas><div class="pad"></div></div>';
  canvas = $("canvas");
  ctx = canvas.getContext("2d", { alpha: false });
  resize();
  canvas.focus({ preventScroll: true });
  frame = requestAnimationFrame(loop);
}
function resize() {
  const g = game;
  if (!g || !document.body.classList.contains("live")) return;
  if (innerWidth < innerHeight !== (g.W === 600)) {
    pause();
    g.resize(innerWidth < innerHeight);
  }
  let scale = (canvas.clientWidth * devicePixelRatio) / g.W > 1.3 ? 2 : 1;
  canvas.width = g.W * scale;
  canvas.height = g.H * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  paint();
}
function paint() {
  let g = game;
  render(g, ctx);
  function set(q, t) {
    if ($(q).textContent !== t) $(q).textContent = t;
  }
  set("#score", "SCORE " + pad(g.score, 6));
  set("#level", (g.bonus ? "SECRET " : g.endless ? "WAVE " : "LEVEL ") + pad(g.bonus ? g.config.id - 10 : g.config.id));
  if ($("#lives").dataset.n != g.lives) {
    $("#lives").dataset.n = g.lives;
    $("#lives").innerHTML = "LIVES " + icon("heart").repeat(g.lives);
    $("#lives").setAttribute("aria-label", g.lives + " lives");
  }
  set(
    ".pad",
    g.config.name +
      " · " +
      (g.phase === "READY"
        ? g.endless
          ? "Drag to aim"
          : "Target " + timeStr(g.config.target)
        : timeStr(g.time)) +
      " · " +
      (g.W === 600 ? "Drag here" : "P to pause"),
  );
}
function loop(now) {
  if (paused || !game || document.hidden) return;
  let g = game;
  if (
    g.phase === "READY" &&
    !held.size &&
    Math.abs(g.goal - g.x) < 0.001 &&
    last
  ) {
    last = now;
    frame = requestAnimationFrame(loop);
    return;
  }
  acc += last ? Math.min(0.07, (now - last) / 1000) : 0;
  last = now;
  while (acc >= step) {
    let dir =
      Number(held.has("arrowright") || held.has("d")) -
      Number(held.has("arrowleft") || held.has("a"));
    if (dir) g.move(g.x + dir * step * 720);
    g.tick();
    acc -= step;
    if (
      ["GAME_OVER", "LEVEL_COMPLETE", "CAMPAIGN_COMPLETE"].includes(g.phase)
    ) {
      newBest = record(g);
      result();
      return;
    }
  }
  state = g.phase === "PLAYING" && g.endless ? "ENDLESS" : g.phase;
  paint();
  frame = requestAnimationFrame(loop);
}
function pause() {
  if (!game || !document.body.classList.contains("live")) return;
  if (!paused) {
    paused = true;
    hush();
  }
  view(
    "PAUSED",
    panel(
      "SYSTEM PAUSED",
      "<h3>" +
        game.config.name +
        '</h3><div class="menu">' +
        btn("resume", "Resume", "yellow") +
        btn("restart", "Restart Level") +
        btn("settings", "Sound Settings") +
        btn("help", "How to Play") +
        btn("home", "Main Menu") +
        "</div>",
      "resume",
    ),
  );
}
function resume() {
  if (!paused || document.hidden) return;
  resetInput();
  $(".overlay")?.remove();
  $(".frame").inert = false;
  paused = false;
  enable();
  playMusic("calm");
  game.move(game.x);
  canvas.focus({ preventScroll: true });
  state = game.phase;
  frame = requestAnimationFrame(loop);
}
function result() {
  let g = game,
    n = g.config.id,
    fail = g.phase === "GAME_OVER",
    all = g.phase === "CAMPAIGN_COMPLETE";
  const early = fail && g.clock <= 10;
  stopMusic();
  beep(newBest ? "record" : fail ? "over" : "win");
  playMusic(early ? "early" : newBest ? "record" : fail ? "over" : "win");
  if (early && newBest) queueRecordMusic();
  let best = newBest ? "<mark>New personal best!</mark>" : "";
  let body = fail
    ? mascot("sad") +
      "<h2>Game Over</h2>" +
      stats({
        "Final score": pad(g.score, 6),
        [g.endless ? "Wave" : "Level"]: pad(n),
      }) +
      best +
      '<div class="actions">' +
      btn("retry", "Retry ↻", "yellow") +
      btn("home", "Main Menu") +
      "</div>" +
      flat("rank", "Leaderboard")
    : icon("cup") +
      "<h3>Level " +
      pad(n) +
      " Cleared!</h3>" +
      stars(g.stars) +
      stats({
        Score: pad(g.score, 6),
        Time: timeStr(g.time),
        Bricks: g.count + " / " + g.total,
      }) +
      best +
      "<small>" +
      (g.lost ? "Patch successful." : "Zero bugs detected.") +
      '</small><div class="actions">' +
      btn(g.bonus ? "next-bonus" : "next", "Next Level " + icon("play"), "dark") +
      btn("retry", "Replay ↻") +
      "</div>";
  if (all) {
    const sum = (k) => save.levels.reduce((a, v) => a + v[k], 0);
    body =
      '<div class="confetti" aria-hidden="true">' +
      Array.from(
        { length: 28 },
        (_, i) =>
          '<i style="left:' +
          ((i * 37) % 100) +
          "%;animation-delay:" +
          i * 0.04 +
          's"></i>',
      ).join("") +
      '</div><div class="actions">' +
      mascot() +
      icon("cup") +
      "</div><h3>✓ SYSTEM RESTORED!</h3><p>All bugs cleared. The system is running perfectly.</p>" +
      stars(g.stars) +
      stats({
        [g.bonus ? "Secret 03" : "Level 05"]: pad(g.score, 6) + " · " + timeStr(g.time),
        "Best total": sum("score"),
        Stars: sum("stars") + " / 15",
        Completed: save.levels.length + " / 5",
        "Best times": timeStr(sum("time")),
        "Best level": Math.max(...save.levels.map((l) => l.score)),
      }) +
      '<div class="actions">' +
      btn("level-1", "Replay Campaign", "yellow") +
      (save.bonus ? btn("bonus", "Secret levels") : btn("support", "Unlock 3 secret levels", "dark")) +

      btn("levels", "Levels") +
      portfolio +
      "</div>";
  }
  view(
    g.phase,
    panel(
      fail ? "SYSTEM CRASHED" : all ? "200 OK" : "LEVEL COMPLETE!",
      body,
      fail || all ? "home" : "levels",
    ),
  );
}
function bonusMenu() {
  let rows = "";
  for (let n = 11; n <= 13; n++)
    rows += n <= 11 + save.bonusLevels
      ? btn("secret-" + n, "Secret " + pad(n - 10) + " · " + designs[n - 1][0], "yellow")
      : '<button disabled>Secret ' + pad(n - 10) + ' · Locked</button>';
  view("BONUS", panel("SECRET SYSTEM", '<p class="info">Three bonus stages. Infinite paddle recovery and 2× ball speed.</p><div class="menu">' + rows + '</div>' + btn("home", "Main Menu")));
}
const upi50 = "upi://pay?pa=shijosylan%40oksbi&pn=Shijo%20Sylan&am=50&cu=INR";
function support() {
  view("SUPPORT", panel("BONUS ACCESS",
    '<p class="info">Support the project with ₹50 to unlock three bonus stages. Scan the QR or open your UPI app.</p>' +
    '<img class="support-qr" src="' + paymentQR + '" alt="UPI QR for ₹50 to shijosylan@oksbi">' +
    '<a class="support-link" href="' + upi50 + '">Pay ₹50 via UPI</a><p>UPI ID · shijosylan@oksbi</p>' +
    '<p class="info">After paying, enter 50 below. This is an honor-system unlock. The game cannot verify UPI payments.</p>' +
    '<label>Access code<input id="access-code" inputmode="numeric" autocomplete="off" maxlength="12"></label>' +
    '<p id="code-status" role="status"></p>' + btn("code", "Unlock bonus levels", "yellow") + btn("home", "Main Menu"), "home"));
}
function unlockDeveloper() {
  developer = true;
  save.bonus = true;
  persist();
  if (game) game.root = true;
  if (active()) game.message("System override active");
}
function enterCode() {
  if ($("#access-code")) {
    if ($("#access-code").value.trim() === "50") {
      save.bonus = true;
      persist();
      bonusMenu();
    } else $("#code-status").textContent = "Code not recognized.";
  }
}

function goBack() {
  if (paused) {
    if (state === "PAUSED") resume();
    else pause();
    return;
  }
  if (state === "RESET_CONFIRMATION") settings();
  else if (state === "LEVEL_SELECT") modes();
  else if (["SUPPORT", "BONUS"].includes(state)) home();
  else if (state === "LEVEL_COMPLETE") levels();
  else if (
    ["HOW_TO_PLAY", "SETTINGS"].includes(state) &&
    origin === "LEVEL_SELECT"
  )
    levels();
  else if (
    ["HOW_TO_PLAY", "SETTINGS"].includes(state) &&
    origin === "MODE_SELECT"
  )
    modes();
  else home();
}
function action(id) {
  enable();
  if (id !== "mute") beep(id === "back" ? "menu" : "yes");
  if (id.startsWith("speed-")) {
    const speed = Number(id.slice(6));
    if ([0.5, 1, 2].includes(speed)) {
      save.speed = speed;
      persist();
      if (game) game.rate = speed;
      document.querySelectorAll(".speed-control button").forEach(b =>
        b.setAttribute("aria-pressed", String(Number(b.dataset.act.slice(6)) === speed)));
    }
    return;
  }
  if (id.startsWith("secret-")) {
    start(Number(id.slice(7)), false, true);
    return;
  }
  if (id.startsWith("level-")) {
    start(Number(id.slice(6)));
    return;
  }
  switch (id) {
    case "home":
      hush();
      home();
      break;
    case "back":
      goBack();
      break;
    case "mode":
      modes();
      break;
    case "levels":
      page = 0;
      levels();
      break;
    case "more":
      page = Math.min(2, page + 1);
      levels();
      break;
    case "prev":
      page = Math.max(0, page - 1);
      levels();
      break;
    case "endless":
      start(1, true);
      break;
    case "next-bonus":
      start(game.config.id + 1, false, true);
      break;
    case "next":
      start(game.config.id + 1);
      break;
    case "retry":
      start(game.endless ? 1 : game.config.id, game.endless, game.bonus);
      break;
    case "bonus":
      bonusMenu();
      break;
    case "support":
      support();
      break;
    case "code":
      enterCode();
      break;
    case "rank":
      ranking();
      break;
    case "pause":
      pause();
      break;
    case "resume":
      resume();
      break;
    case "restart":
      pause();
      view(
        "RESTART_CONFIRMATION",
        panel(
          "RESTART?",
          '<p>Discard this attempt?</p><div class="actions">' +
            btn("retry", "Restart", "yellow") +
            btn("pause", "Cancel") +
            "</div>",
          "pause",
        ),
      );
      break;
    case "settings":
      origin = state;
      settings();
      break;
    case "help":
      origin = state;
      help();
      break;
    case "about":
      view(
        "ABOUT",
        panel(
          "ABOUT MADI",
          mascot() +
            '<h3>404: Block Breaker</h3><p class="info">An arcade game by Shijo Sylan. HTTP errors are the bricks, your paddle is the debugger, and the white ball is your debug packet. Scores stay on this device.</p>' +
            btn("mode", "Play Game", "yellow"),
        ),
      );
      break;
    case "apply":
      save.name =
        $("input")
          .value.toUpperCase()
          .replace(/[^A-Z0-9]/g, "")
          .slice(0, 5) || "YOU";
      persist();
      goBack();
      break;
    case "clear":
      view(
        "RESET_CONFIRMATION",
        panel(
          "RESET PROGRESS?",
          '<p>Erase campaign progress and scores on this device?</p><div class="actions">' +
            btn("erase", "Erase scores", "yellow") +
            btn("back", "Cancel") +
            "</div>",
        ),
      );
      break;
    case "erase":
      Object.assign(save, { levels: [], unlocked: 1, ranks: [], endless: 0, bonus: false, bonusLevels: 0 });
      developer = false;
      persist();
      home();
      break;
    case "mute":
      save.sound = !save.sound;
      persist();
      if (save.sound) {
        enable();
        beep("yes");
        if (active()) playMusic("calm");
      } else hush();
      if (state === "SETTINGS") {
        let b = $('.panel [data-act="mute"]');
        b.innerHTML =
          icon(save.sound ? "sound" : "mute") +
          " Sound " +
          (save.sound ? "on" : "off");
      }
      if (canvas && $('header [data-act="mute"]')) {
        let b = $('header [data-act="mute"]');
        b.innerHTML = icon(save.sound ? "sound" : "mute");
        b.title = save.sound ? "Mute" : "Unmute";
        b.setAttribute("aria-label", b.title);
      }
      break;
    case "full":
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else document.documentElement.requestFullscreen?.().catch(() => {});
      break;
  }
}
