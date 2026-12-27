const fs = require("node:fs"),
  assert = require("node:assert/strict");
const { level, tick, launch, pos, stages, dt, predict, revive } = new Function(
  ["world.js", "engine.js"].map((x) => fs.readFileSync(x, "utf8")).join("\n") +
    "\nreturn {level,tick,launch,pos,stages,dt,predict,revive}",
)();
function simulate(l, j, wait, boost, offset) {
  let dest = l.pads[j];
  for (let i = 0; i < wait; i++) if (tick(l) === "fall") return;
  function jump() {
    let d =
      0.45 + Math.sqrt((2 * (121.5 - Math.min(dest.y - l.p.y, 117))) / 1200);
    let x =
      pos(dest, l.time + d) +
      Math.max(-dest.w * 0.36, Math.min(dest.w * 0.36, offset));
    launch(l, x, dest.y);
  }
  jump();
  for (let k = 1; k < 240; k++) {
    let e = tick(l);
    if (e) return e !== "fall" && l.p.ground === j ? e : null;
    if (k === boost) jump();
  }
}
let stars = 0;
for (let n = 0; n < 20; n++) {
  let l = level(n),
    event;
  for (let j = 1; j < l.pads.length; j++) {
    let dy = l.pads[j].y - l.p.y,
      result = null,
      score = -Infinity;
    outer: for (let wait of [0, 24, 72, 120, 180, 240, 310]) {
      for (let boost of dy > 121
        ? [50, 36, 64, 28, 76]
        : n
          ? [0, 52, 30, 70]
          : [0]) {
        for (let offset of [0, 20, -20, 32, -32]) {
          let c = structuredClone(l);
          let e = simulate(c, j, wait, boost, offset);
          if (!e || (c.pads[j].violet && !c.pads[j].lit)) continue;
          let value =
            c.lights.filter((q) => q.got).length * 100 -
            Math.abs(offset) -
            wait / 50;
          if (value > score) {
            score = value;
            result = c;
            event = e;
          }
          if (c.lights.every((a) => a.y > c.p.y + 70 || a.got)) break outer;
        }
      }
    }
    if (!result) throw Error("Blocked at " + (n + 1) + " pad " + j);
    l = result;
  }
  assert.equal(event, "win");
  let k = l.lights.filter((a) => a.got).length;
  stars += k;
  console.log(
    n + 1,
    l.jumps,
    k,
    l.lights.filter((q) => !q.got),
  );
}
console.log("Total", stars);
assert.equal(stars, 60);
