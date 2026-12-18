// Pure logic for the One Room mode (no THREE, no DOM), so it can be tested with plain node.
// Unity numbers are kept as they are in oneroom.json (left-handed, Z forward).
// The scene is right-handed, so every position/rotation that goes to the scene is flipped on Z.

const D2R = Math.PI / 180;

/* ---------------------------- Unity -> scene conversion ---------------------------- */
export const toScenePos = (p) => [p[0], p[1], -p[2]];
export const toUnityPos = (p) => [p[0], p[1], -p[2]];
/* Euler degrees (Unity order Z, X, Y = three 'YXZ') -> scene Euler degrees */
export const toSceneEuler = (r) => [-r[0], -r[1], r[2]];
/* quaternion [x,y,z,w] Unity -> scene */
export const toSceneQuat = (q) => [-q[0], -q[1], q[2], q[3]];

export const qMul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];

export const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

export const qAxis = (axis, deg) => {
  const a = typeof axis === 'string' ? AXES[axis] : axis;
  const s = Math.sin((deg * D2R) / 2);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos((deg * D2R) / 2)];
};

/* Unity Euler -> quaternion (Unity applies Z, then X, then Y) */
export const eulerToQuat = (r) => qMul(qMul(qAxis('y', r[1]), qAxis('x', r[0])), qAxis('z', r[2]));

export const rotVec = (q, v) => {
  const [x, y, z, w] = q;
  const [vx, vy, vz] = v;
  const tx = 2 * (y * vz - z * vy);
  const ty = 2 * (z * vx - x * vz);
  const tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
};

/* a hinge turns about an axis through the object's origin: closed rotation * AngleAxis(angle) */
export const hingeQuat = (closedQ, axis, angle) => qMul(closedQ, qAxis(axis, angle));

/* a drawer slides along its own axis */
export const slidePos = (closedPos, closedQ, axis, distance) => {
  const d = rotVec(closedQ, AXES[axis].map((c) => c * distance));
  return [closedPos[0] + d[0], closedPos[1] + d[1], closedPos[2] + d[2]];
};

export const lockAccepts = (acceptsKey, keyId) => !!acceptsKey && acceptsKey === keyId;

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const approach = (v, target, step) => (v < target ? Math.min(target, v + step) : Math.max(target, v - step));

/* ------------------------------------ boxes ------------------------------------ */
/* a box is { minX, maxX, minY, maxY, minZ, maxZ } in scene space */
export const boxFromCenterSize = (c, s) => ({
  minX: c[0] - s[0] / 2, maxX: c[0] + s[0] / 2,
  minY: c[1] - s[1] / 2, maxY: c[1] + s[1] / 2,
  minZ: c[2] - s[2] / 2, maxZ: c[2] + s[2] / 2,
});

/* point inside a Unity-space zone { center|position, size } (full extents) */
export const insideZone = (zone, p) => {
  const c = zone.center ?? zone.position;
  return Math.abs(p[0] - c[0]) <= zone.size[0] / 2 && Math.abs(p[1] - c[1]) <= zone.size[1] / 2 && Math.abs(p[2] - c[2]) <= zone.size[2] / 2;
};

export const spaceAt = (game, p) => game.spaces.find((s) => s.zones.some((z) => insideZone(z, p)))?.id ?? null;

/* circle (player) against the boxes whose height overlaps [y0, y1] */
export const blockedAt = (x, z, r, y0, y1, boxes) => {
  for (const b of boxes) {
    if (b.disabled || b.maxY <= y0 || b.minY >= y1) continue;
    const dx = clamp(x, b.minX, b.maxX) - x;
    const dz = clamp(z, b.minZ, b.maxZ) - z;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
};

/* moves on X then Z separately, so the player slides along walls */
export const moveWithCollision = (x, z, dx, dz, r, y0, y1, boxes) => {
  let nx = x;
  let nz = z;
  if (dx && !blockedAt(x + dx, nz, r, y0, y1, boxes)) nx = x + dx;
  if (dz && !blockedAt(nx, z + dz, r, y0, y1, boxes)) nz = z + dz;
  return [nx, nz];
};

/* a ray (origin o, direction d, both scene space) against a box; returns the distance or null */
export const rayBox = (o, d, b, maxDist = Infinity) => {
  let tmin = 0;
  let tmax = maxDist;
  const mins = [b.minX, b.minY, b.minZ];
  const maxs = [b.maxX, b.maxY, b.maxZ];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (o[i] < mins[i] || o[i] > maxs[i]) return null;
    } else {
      let t1 = (mins[i] - o[i]) / d[i];
      let t2 = (maxs[i] - o[i]) / d[i];
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  return tmin;
};

/* the crawl volume (a duct) the player stands in, in Unity space; null when walking */
export const crawlVolumeAt = (volumes, p, slack = 0.05) => {
  for (const v of volumes) {
    if (Math.abs(p[1] - v.from[1]) > 0.5) continue;
    const minX = Math.min(v.from[0], v.to[0]) - v.width / 2 - slack;
    const maxX = Math.max(v.from[0], v.to[0]) + v.width / 2 + slack;
    const minZ = Math.min(v.from[2], v.to[2]) - v.width / 2 - slack;
    const maxZ = Math.max(v.from[2], v.to[2]) + v.width / 2 + slack;
    if (p[0] >= minX && p[0] <= maxX && p[2] >= minZ && p[2] <= maxZ) return v;
  }
  return null;
};

/* ------------------------------------ clues ------------------------------------ */
/* where each clue of the fixed layout lies, as { clue, anchor, space, position, rotation } (Unity space) */
export const placeClues = (data) => {
  const out = [];
  for (const f of data.game.fixedLayout) {
    const clue = data.game.clues.find((c) => c.id === f.clue);
    for (const [spaceId, space] of Object.entries(data.spaces)) {
      const anchor = space.anchors.find((a) => a.id === f.anchor);
      if (anchor) out.push({ clue, anchor, space: spaceId, position: anchor.position, rotation: anchor.rotation });
    }
  }
  return out;
};

/* ---------------------------------- game state ---------------------------------- */
export const HINT_STYLE = {
  nudge: { title: 'HINT', color: '#59b3ff' },
  clue: { title: 'CLUE', color: '#ffbf4d' },
  solution: { title: 'SOLUTION', color: '#ff6659' },
};

/* mirrors GameState.cs: facts in, steps out. The game ends when the final step is done. */
export const createGameState = (game, on = {}) => {
  const clues = new Set();
  const locks = new Set();
  const zones = new Set();
  const spaces = new Set();
  const done = new Set();
  const s = {
    timeRemaining: game.timeLimitSeconds,
    running: false,
    escaped: false,
    timeUp: false,
    currentSpace: null,
    nextHintIndex: 0,
  };

  const emit = (name, ...a) => on[name] && on[name](...a);

  const evaluate = () => {
    for (const step of game.steps) {
      if (done.has(step.id)) continue;
      const w = step.when;
      const ok =
        (w.lockOpened && locks.has(w.lockOpened)) ||
        (w.spaceEntered && spaces.has(w.spaceEntered)) ||
        (w.zoneEntered && zones.has(w.zoneEntered)) ||
        (w.clueFound && clues.has(w.clueFound));
      if (!ok) continue;
      done.add(step.id);
      emit('step', step);
      if (step.id === game.finalStep && !s.escaped) {
        s.escaped = true;
        s.running = false;
        emit('escaped');
      }
    }
  };

  s.reportClue = (id) => { if (id && !clues.has(id)) { clues.add(id); emit('clue', id); evaluate(); } };
  s.reportLock = (id) => { if (id && !locks.has(id)) { locks.add(id); emit('lock', id); evaluate(); } };
  s.reportZone = (id) => { if (id && !zones.has(id)) { zones.add(id); emit('zone', id); evaluate(); } };
  s.reportSpace = (id) => {
    if (!id || id === s.currentSpace) return;
    s.currentSpace = id;
    spaces.add(id);
    emit('space', id);
    evaluate();
  };

  s.isLockOpen = (id) => locks.has(id);
  s.cluesFound = () => clues.size;
  s.stepsDone = () => done.size;
  s.currentStep = () => game.steps.find((st) => !done.has(st.id)) ?? null;
  s.setRunning = (v) => { if (!s.escaped && !s.timeUp) s.running = v; };

  s.tick = (dt) => {
    if (!s.running || s.escaped) return;
    s.timeRemaining = Math.max(0, s.timeRemaining - dt);
    if (s.timeRemaining <= 0 && !s.timeUp) {
      s.timeUp = true;
      s.running = false;
      emit('timeUp');
    }
  };

  /* the next authored hint in list order (what F5 does in Unity) */
  s.nextHint = () => {
    if (!game.hints.length) return null;
    const h = game.hints[s.nextHintIndex % game.hints.length];
    s.nextHintIndex += 1;
    return h;
  };

  return s;
};

export const formatTime = (sec) => {
  const t = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};
