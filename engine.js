const dt = 1 / 120,
  clamp = (n, a, b) => Math.max(a, Math.min(b, n));
function level(n) {
  const [name, story, start, steps, enemies = [], wind = 0] = stages[n];
  let pads = [{ x: start, y: 0, w: 100 }],
    height = 0;
  steps.forEach(([x, dy, kind = "", w], j) => {
    height += dy;
    pads.push({
      x,
      y: height,
      kind,
      violet: n >= 10 && kind === "b" && dy < 120,
      w:
        w ||
        (j === steps.length - 1
          ? 94
          : kind === "s"
            ? 88
            : Math.max(58, 85 - n * 2)),
      broken: false,
    });
  });
  let lights = [1, Math.floor(steps.length * 0.55), steps.length - 1].map(
    (j, i) => {
      let pad = pads[j];
      return {
        x: clamp(pad.x + (i === 1 ? (pad.x < 180 ? 48 : -48) : 0), 18, 342),
        y: pad.y + (i === 1 ? 52 : 32),
        got: false,
      };
    },
  );
  return {
    name,
    story,
    n,
    pads,
    lights,
    wind,
    enemies,
    height,
    time: 0,
    checkpoint: 0,
    jumps: 0,
    falls: 0,
    p: {
      x: start,
      y: 0,
      vx: 0,
      vy: 0,
      ground: 0,
      ready: n > 0,
      dir: start > 180 ? -1 : 1,
    },
  };
}
function pos(pad, time) {
  return pad.x + (pad.kind === "m" ? 30 * Math.sin(time * 1.65 + pad.y) : 0);
}
function foe([x, y, r], time) {
  return {
    x: x + Math.sin(time * 2 + y) * r,
    y: y + Math.cos(time * 2 + y) * 11,
  };
}
function launch(l, x, y) {
  let p = l.p,
    air = p.ground < 0;
  if (air && !p.ready) return false;
  if (air) {
    if (l.n >= 10) l.echo = echoPath(l);
    p.ready = false;
  } else if (l.pads[p.ground].kind === "c") l.pads[p.ground].broken = true;
  // Apunta al cruce descendente de la parábola con la altura indicada.
  let duration = flightTime(y - p.y);
  p.vx = clamp((x - p.x) / duration - (l.wind * duration) / 2, -320, 320);
  p.dir = Math.sign(p.vx) || p.dir;
  p.vy = 540;
  p.ground = -1;
  l.jumps++;
  return true;
}
// La sombra continúa exactamente la parábola que Hibana abandona.
// Calculamos su recorrido una sola vez, sin activar objetos durante el cálculo.
function echoPath(l) {
  const future = {
    ...l,
    p: { ...l.p },
    pads: l.pads.map((a) => ({ ...a })),
    echo: null,
    enemies: [],
  };
  const path = [];
  for (let i = 0; i < 200; i++) {
    const event = tick(future, true);
    path.push({ ...future.p });
    if (event) break;
  }
  return { path, index: 0 };
}
function tick(l, preview = false) {
  if (l.echo) {
    let ghost = l.echo.path[l.echo.index++];
    if (!ghost) l.echo = null;
    else {
      let q = l.pads[ghost.ground];
      if (q?.kind === "b") q.lit = true;
      if (!preview)
        for (let light of l.lights)
          if (Math.hypot(ghost.x - light.x, ghost.y + 12 - light.y) < 22)
            light.got = true;
    }
  }
  let p = l.p,
    old = p.y,
    prev = l.time;
  l.time += dt;
  if (p.ground >= 0) {
    let pad = l.pads[p.ground];
    p.x += pos(pad, l.time) - pos(pad, prev);
  } else {
    p.x += p.vx * dt + (l.wind * dt * dt) / 2;
    p.vx += l.wind * dt;
    p.y += p.vy * dt - 600 * dt * dt;
    p.vy -= 1200 * dt;
    if (p.x < 10 || p.x > 350) {
      p.x = clamp(p.x, 10, 350);
      p.vx *= -0.72;
      p.dir = Math.sign(p.vx);
    }
    if (p.vy < 0)
      for (let j = l.pads.length - 1; j >= 0; j--) {
        let pad = l.pads[j];
        if (
          !pad.broken &&
          old >= pad.y &&
          p.y <= pad.y &&
          Math.abs(pos(pad, l.time) - p.x) <= pad.w / 2 + 4
        ) {
          p.ground = j;
          p.y = pad.y;
          p.vy = 0;
          p.ready = l.n > 0;
          break;
        }
      }
  }
  if (!preview)
    for (let light of l.lights)
      if (Math.hypot(p.x - light.x, p.y + 12 - light.y) < 22) light.got = true;
  if (p.y < l.pads[l.checkpoint].y - 155) return "fall";
  for (let e of l.enemies) {
    let a = foe(e, l.time);
    if (Math.hypot(a.x - p.x, a.y - p.y - 12) < 22) return "fall";
  }
  if (p.ground >= 0) {
    let pad = l.pads[p.ground];
    if (pad.kind === "b" && !pad.violet) pad.lit = true;
    if (
      pad.kind === "s" &&
      l.pads.slice(0, p.ground).every((q) => q.kind !== "b" || q.lit)
    )
      l.checkpoint = Math.max(l.checkpoint, p.ground);
    if (p.ground === l.pads.length - 1) return locked(l) ? "locked" : "win";
    return "land";
  }
}
function locked(l) {
  return l.pads.some((q) => q.kind === "b" && !q.lit);
}
function revive(l) {
  let pad = l.pads[l.checkpoint];
  l.falls++;
  l.echo = null;
  Object.assign(l.p, {
    x: pad.x,
    y: pad.y,
    vx: 0,
    vy: 0,
    ground: l.checkpoint,
    ready: l.n > 0,
  });
  for (let q of l.pads) q.broken = false;
}
function flightTime(rise) {
  return 0.45 + Math.sqrt((2 * (121.5 - clamp(rise, -200, 117))) / 1200);
}
function targetX(pad, time, y) {
  return pos(pad, time + flightTime(pad.y - y));
}
function forecastCopy(l) {
  return {
    ...l,
    echo: l.echo ? { ...l.echo } : null,
    p: { ...l.p },
    pads: l.pads.map((a) => ({ ...a })),
  };
}
function predict(l, x, y) {
  const copy = forecastCopy(l),
    points = [];
  if (!launch(copy, x, y)) return points;
  for (let k = 0; k < 230; k++) {
    let event = tick(copy, true);
    if (k % 4 === 0 || event) points.push({ ...copy.p, event });
    if (event) break;
  }
  return points;
}

// Simula hasta el vértice y vuelve a apuntar desde allí. Las tablas móviles
// cambian de posición durante ambos tramos, también en la vista previa.
function longJump(l, target) {
  const pad = l.pads[target.pad];
  return !!(
    pad &&
    l.p.ready &&
    l.p.ground >= 0 &&
    pad.y - l.p.y > 121.5 &&
    pad.y - l.p.y <= 243
  );
}
function planJump(l, target) {
  const dots = predict(l, target.x, target.y);
  if (!longJump(l, target)) return { dots };
  const future = forecastCopy(l);
  launch(future, target.x, target.y);
  while (future.p.vy > 0) if (tick(future, true)) return { dots };
  const pad = future.pads[target.pad];
  const x = pad.kind === "m" ? targetX(pad, future.time, future.p.y) : target.x;
  const second = predict(future, x, pad.y);
  return { dots: dots.filter((a) => a.vy > 0), apex: future.p, second };
}
