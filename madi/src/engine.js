const step = 1 / 240,
  limit = (x, a, b) => Math.max(a, Math.min(x, b)),
  combo = (n) => (n >= 16 ? 4 : n >= 11 ? 3 : n >= 7 ? 2 : n >= 4 ? 1.5 : 1);
class Game {
  constructor(n, endless, portrait, sound = () => {}) {
    this.endless = endless;
    this.bonus = false;
    this.root = false;
    this.rate = 1;
    this.lives = 3;
    this.score = 0;
    this.sound = sound;
    this.lost = 0;
    this.clock = 0;
    this.load(n, portrait);
  }
  load(n, portrait) {
    this.config = level(n, this.endless);
    this.time = 0;
    this.combo = 0;
    this.count = 0;
    this.fx = [];
    this.drops = [];
    this.effects = {};
    this.particles = [];
    this.pool = [];
    this.haste = 0;
    this.flash = 0;
    this.notice = "";
    this.noteTime = 0;
    this.bricks = [];
    this.config.rows.forEach((s, i) =>
      [...s].forEach((c, j) => {
        if (c !== ".")
          this.bricks.push({
            i,
            j,
            code: codes[c],
            hp: c === "T" ? 3 : c === "H" ? 2 : 1,
            flash: 0,
          });
      }),
    );
    this.total = this.bricks.length;
    this.balls = [];
    this.W = 0;
    this.resize(portrait);
    this.x = this.goal = this.W / 2;
    this.serve();
  }
  resize(portrait) {
    let w = portrait ? 600 : 960,
      h = portrait ? 846 : 600;
    if (this.W) {
      let sx = w / this.W,
        sy = h / this.H;
      this.x *= sx;
      this.goal *= sx;
      for (let o of [...this.balls, ...this.drops]) {
        o.x *= sx;
        o.y *= sy;
      }
    }
    this.W = w;
    this.H = h;
    this.py = h - (portrait ? 74 : 48);
    this.r = portrait ? 10 : 9;
    this.base = this.config.width * (portrait ? 0.82 : 1);
    const width = (w - 44) / this.config.cols,
      height = portrait ? 44 : 36;
    for (let b of this.bricks)
      Object.assign(b, {
        x: 25 + width * b.j,
        y: (portrait ? 54 : 37) + height * b.i,
        w: width - 6,
        h: height - 6,
      });
    this.move(this.goal);
    this.x = limit(this.x, this.pw / 2, w - this.pw / 2);
    this.dock();
  }
  get pw() {
    return this.base * (this.effects.EXTEND ? 1.48 : 1);
  }
  get speed() {
    return this.rate * (this.root || this.bonus ? 2 : 1) * Math.min(
      this.config.cap,
      (this.config.speed + Math.min(125, this.count * 2 + this.time * 0.6)) *
        (this.haste ? 1.28 : 1) *
        (this.effects.SLOW ? 0.71 : 1),
    );
  }
  serve() {
    this.phase = "READY";
    this.noteTime = 0;
    this.balls = [
      {
        x: this.x,
        y: this.py - this.r - 1,
        stuck: true,
        dx: 0,
        dy: -1,
        trail: [],
      },
    ];
  }
  dock() {
    for (let b of this.balls)
      if (b.stuck) {
        b.x = this.x;
        b.y = this.py - this.r - 1;
      }
  }
  move(x) {
    this.goal = limit(x, this.pw / 2, this.W - this.pw / 2);
  }
  launch() {
    if (!["READY", "PLAYING"].includes(this.phase)) return;
    for (let b of this.balls)
      if (b.stuck) {
        b.stuck = false;
        this.angle(b, (this.x / this.W - 0.5) * 1.6 + 0.29);
        this.sound("launch");
      }
    this.phase = "PLAYING";
  }
  angle(b, a) {
    a = limit(a, -1.17, 1.17);
    if (Math.abs(a) < 0.09) a = a < 0 ? -0.09 : 0.09;
    b.dx = Math.sin(a);
    b.dy = -Math.cos(a);
  }
  message(s) {
    this.notice = s;
    this.noteTime = 1.35;
  }
  patch(name) {
    this.sound("patch");
    this.message(
      {
        FORK: "Process forked.",
        "+1 UP": "Backup restored.",
      }[name] || name,
    );
    if (name === "FORK") {
      let b = this.balls[0];
      if (!b) return;
      for (let a of [-0.72, 0.72])
        if (this.balls.length < 5) {
          let clone = { x: b.x, y: b.y, trail: [] };
          this.angle(clone, a);
          this.balls.push(clone);
        }
    } else if (name === "+1 UP") this.lives = Math.min(5, this.lives + 1);
    else {
      if (!this.effects[name] && Object.keys(this.effects).length >= 4)
        delete this.effects[Object.keys(this.effects)[0]];
      this.effects[name] = {
        EXTEND: 10,
        SLOW: 7,
        ROOT: 5,
        "2X": 10,
        CATCH: 9,
      }[name];
    }
  }
  locked(b) {
    return b.code === 503 && Math.floor(this.time / 1.9 + b.i) % 2 === 0;
  }
  damage(b) {
    if (!b.hp || this.locked(b)) return false;
    b.flash = 0.06;
    if (--b.hp) {
      this.sound("hit");
      return false;
    }
    this.count++;
    this.combo++;
    const pts =
      points[b.code] * combo(this.combo) * (this.effects["2X"] ? 2 : 1);
    this.score += pts;
    this.sound("break");
    if ([4, 7, 11, 16].includes(this.combo)) this.sound("combo");
    if (this.combo === 5 || this.combo === 10)
      this.message(this.combo === 5 ? "Nice patch!" : "Debugging like a pro.");
    let x = b.x + b.w / 2,
      y = b.y + b.h / 2;
    if (this.fx.length < 18) this.fx.push({ x, y, t: 0.46, pts });
    for (let i = 0; i < 9 && this.particles.length < 100; i++)
      this.particles.push(
        Object.assign(this.pool.pop() || {}, {
          x,
          y,
          dx: Math.random() * 390 - 195,
          dy: Math.random() * 360 - 220,
          t: 0.22,
        }),
      );
    if (b.code === 429) this.haste = 4;
    if (b.code === 200 || (this.config.id > 1 && Math.random() < 0.1)) {
      const list = this.config.patches;
      if (this.drops.length < 12)
        this.drops.push({
          x,
          y,
          name: list[Math.floor(Math.random() * list.length)],
        });
    }
    if (b.code === 502)
      for (let c of this.bricks)
        if (c !== b && Math.abs(c.i - b.i) <= 1 && Math.abs(c.j - b.j) <= 1)
          this.damage(c);
    return true;
  }
  collide(ball) {
    const r = this.r;
    for (let box of this.bricks) {
      if (!box.hp) continue;
      let x = ball.x - limit(ball.x, box.x, box.x + box.w),
        y = ball.y - limit(ball.y, box.y, box.y + box.h),
        d = x * x + y * y;
      if (d >= r * r) continue;
      if (d === 0) {
        ball.y = box.y + box.h + r + 0.1;
        ball.dy = Math.abs(ball.dy);
        return;
      }
      d = Math.sqrt(d);
      x /= d;
      y /= d;
      let dot = ball.dx * x + ball.dy * y;
      if (dot >= 0) continue;
      let broken = this.damage(box);
      if (this.effects.ROOT && broken && box.code === 404) continue;
      ball.x += x * (r - d + 0.05);
      ball.y += y * (r - d + 0.05);
      ball.dx -= 2 * dot * x;
      ball.dy -= 2 * dot * y;
      if (box.code === 302 && broken) ball.dx += ball.dx >= 0 ? 0.44 : -0.44;
      let sign = Math.sign(ball.dy) || -1;
      this.angle(ball, Math.atan2(ball.dx, Math.abs(ball.dy)));
      ball.dy *= -sign;
      return;
    }
  }
  tick(dt = step) {
    if (this.phase === "LIFE_LOST") {
      if ((this.delay -= dt) <= 0) this.serve();
      return;
    }
    if (!["READY", "PLAYING"].includes(this.phase)) return;
    this.move(this.goal);
    this.x += limit(this.goal - this.x, -1500 * dt, 1500 * dt);
    this.x = limit(this.x, this.pw / 2, this.W - this.pw / 2);
    this.dock();
    if (this.phase === "READY") return;
    this.time += dt;
    this.clock += dt;
    this.noteTime -= dt;
    this.haste = Math.max(0, this.haste - dt);
    this.flash = Math.max(0, this.flash - dt);
    for (let k in this.effects)
      if ((this.effects[k] -= dt) <= 0) delete this.effects[k];
    for (let b of this.bricks) if (b.flash) b.flash = Math.max(0, b.flash - dt);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];
      p.x += p.dx * dt;
      p.y += p.dy * dt;
      if ((p.t -= dt) <= 0) this.pool.push(this.particles.splice(i, 1)[0]);
    }
    for (let i = this.fx.length - 1; i >= 0; i--)
      if ((this.fx[i].t -= dt) <= 0) this.fx.splice(i, 1);
    for (let i = this.drops.length - 1; i >= 0; i--) {
      let p = this.drops[i];
      p.y += dt * 210;
      if (
        Math.abs(p.y - this.py) < 13 &&
        Math.abs(p.x - this.x) < this.pw / 2 + 21
      ) {
        this.patch(p.name);
        this.drops.splice(i, 1);
      } else if (p.y > this.H) this.drops.splice(i, 1);
    }
    const r = this.r,
      v = this.speed * dt;
    for (let i = this.balls.length - 1; i >= 0; i--) {
      let b = this.balls[i];
      if (b.stuck) continue;
      if (!(b.trailClock > 0)) {
        let q = b.trail.length === 6 ? b.trail.pop() : {};
        q.x = b.x;
        q.y = b.y;
        b.trail.unshift(q);
        b.trailClock = 0.016;
      }
      b.trailClock -= dt;
      let old = b.y, oldX = b.x;
      b.x += v * b.dx;
      b.y += v * b.dy;
      if (b.x < r || b.x > this.W - r) {
        b.dx = b.x < r ? Math.abs(b.dx) : -Math.abs(b.dx);
        b.x = limit(b.x, r, this.W - r);
        this.sound("wall");
      }
      if (b.y < r) {
        b.y = r;
        b.dy = Math.abs(b.dy);
        this.sound("wall");
      }
      if (
        b.dy > 0 &&
        old + r <= this.py &&
        b.y + r >= this.py &&
        Math.abs(
          oldX + (b.x - oldX) * ((this.py - r - old) / (b.y - old)) - this.x
        ) <= this.pw / 2
      ) {
        b.y = this.py - r - 0.1;
        this.angle(b, ((b.x - this.x) / (this.pw / 2)) * 1.16);
        this.combo = 0;
        this.flash = 0.09;
        this.sound("bounce");
        if (this.effects.CATCH) {
          b.stuck = true;
          delete this.effects.CATCH;
          this.message("Caught! Tap to launch.");
        }
      }
      if (b.y > this.H - r && (this.root || this.bonus)) {
        b.y = this.H - r;
        b.dy = -Math.abs(b.dy);
        this.sound("bounce");
      }
      if (b.y > this.H + r) {
        this.balls.splice(i, 1);
        continue;
      }
      this.collide(b);
    }
    if (this.count === this.total) {
      this.score +=
        500 +
        100 * this.lives +
        (this.lost === 0 ? 500 : 0) +
        Math.max(0, Math.floor(this.config.target - this.time)) * 5;
      this.stars =
        this.lost === 0 && this.time <= this.config.target
          ? 3
          : this.lost <= 1
            ? 2
            : 1;
      if (this.endless) {
        this.sound("win");
        this.load(this.config.id + 1, this.W === 600);
        return;
      }
      this.phase =
        this.config.id === (this.bonus ? 13 : 5) ? "CAMPAIGN_COMPLETE" : "LEVEL_COMPLETE";
      return;
    }
    if (!this.balls.length) {
      this.combo = 0;
      this.lost++;
      this.effects = {};
      this.drops = [];
      this.haste = 0;
      this.delay = 0.78;
      this.phase = --this.lives ? "LIFE_LOST" : "GAME_OVER";
      if (this.lives) this.sound("lost");
    }
  }
}
