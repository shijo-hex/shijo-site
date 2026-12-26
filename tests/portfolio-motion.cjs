const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname,"../motion.js"),"utf8");
const css = fs.readFileSync(path.join(__dirname,"../style.css"),"utf8");
const start = source.indexOf('const ring = document.createElement("i");');
const end = source.indexOf('\n    },\n  );',start);
assert(start > 0 && end > start);
let target = "summary", callback, next = 0;
const doc = new Map(), win = new Map(), classes = new Set();
const ring = {
  hidden:true, style:{}, setAttribute(){}, remove(){},
  classList:{ toggle(k,on){on?classes.add(k):classes.delete(k)}, remove(k){classes.delete(k)} }
};
function handlers(map) {return {addEventListener:(k,v)=>map.set(k,v),removeEventListener:k=>map.delete(k)}}
const document = {...handlers(doc),createElement:()=>ring,body:{append(){}},elementFromPoint:()=>({closest:()=>target==="summary"?{}:null})};
const window = handlers(win);
const cleanup = vm.runInNewContext('(function(){'+source.slice(start,end)+'})()',{
  document,window,requestAnimationFrame(fn){callback=fn;return ++next},cancelAnimationFrame(){callback=null}
});
function flush(){const fn=callback;callback=null;fn?.()}
doc.get("pointermove")({pointerType:"mouse",clientX:984,clientY:507});flush();
assert.equal(ring.style.transform,"translate3d(984px,507px,0)");
assert(classes.has("over"));
target="text";
win.get("scroll")();flush();
assert.equal(ring.style.transform,"translate3d(984px,507px,0)");
assert(!classes.has("over"));
doc.get("pointermove")({pointerType:"touch",clientX:1,clientY:1});flush();
assert.equal(ring.style.transform,"translate3d(984px,507px,0)");
win.get("blur")();assert(ring.hidden);
cleanup();assert.equal(doc.size,0);assert.equal(win.size,0);
assert.match(css,/#ring\.over::before\s*\{\s*transform: scale\(1\.5\)/);
assert.doesNotMatch(css,/#ring\.over\s*\{[^}]*scale\s*:/);
assert.match(source,/!compact\.matches && !location\.hash/);
assert.match(source,/scrub: compact\.matches \? 0\.18 : 0\.45/);
console.log("PASS cursor anchor, scroll hover, touch exclusion, blur cleanup and mobile timing");
