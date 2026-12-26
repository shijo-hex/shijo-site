const fs = require("fs"), assert = require("node:assert/strict");
const { Game, level, combo, step, patches } = new Function(
  fs.readFileSync("src/levels.js", "utf8") +
  fs.readFileSync("src/engine.js", "utf8") +
  ";return {Game,level,combo,step,patches}"
)();
assert.deepEqual([1,4,7,11,16].map(combo),[1,1.5,2,3,4]);
const layouts = new Set();
for (const n of [1,2,3,4,5,11,12,13]) {
  const c=level(n);
  assert(c.rows.every(r=>r.length===c.cols),c.name);
  layouts.add(c.rows.join("/"));
  for (const portrait of [false,true]) {
    const g=new Game(n,false,portrait);
    assert.equal(g.lives,3);
    g.launch();
    const normal=g.speed;
    for (const rate of [0.5,1,2]) {
      g.rate=rate;
      assert.equal(g.speed,normal*rate);
    }
    g.rate=1;
    g.root=true;
    assert.equal(g.speed,normal*2);
    g.balls[0].y=g.H+10;
    g.tick();
    assert.equal(g.lives,3);
    assert(g.balls[0].dy<0);
    g.root=false; g.bonus=true;
    g.root=true; g.bonus=false; const doubled=g.speed; g.root=false; g.bonus=true;
    assert.equal(g.speed,doubled);
    g.bonus=n>=11;
    g.count=g.total;
    g.tick();
    assert.equal(g.phase,(n===5 || n===13) ? "CAMPAIGN_COMPLETE" : "LEVEL_COMPLETE");
  }
}
assert.equal(layouts.size,8);
for (const portrait of [false,true]) {
  const g=new Game(1,false,portrait);
  g.launch(); g.balls=[];
  g.tick(); assert.equal(g.lives,2);
  g.tick(1); g.launch(); g.balls=[];
  g.tick(); assert.equal(g.lives,1);
  g.tick(1); g.launch(); g.balls=[];
  g.tick(); assert.equal(g.phase,"GAME_OVER");
  const p=new Game(3,false,portrait);
  p.launch();
  const ball=p.balls[0];
  ball.x=p.x < p.W/2 ? p.W-30 : 30;
  ball.y=p.py-p.r-1; ball.dx=0; ball.dy=1;
  for(let i=0;i<240 && p.lives===3;i++) p.tick();
  assert.equal(p.lives,2);
  assert.equal(p.phase,"LIFE_LOST");
  const hit=new Game(3,false,portrait);
  hit.launch();
  Object.assign(hit.balls[0],{x:hit.x,y:hit.py-hit.r-1,dx:0,dy:1});
  for(let i=0;i<5;i++) hit.tick();
  assert(hit.balls[0].dy<0); assert.equal(hit.lives,3);
  p.patch("2X");p.damage(p.bricks[0]);assert.equal(p.score,200);
}
console.log("5 campaign layouts, 3 bonus layouts, speeds, override and lives passed.");
