import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

/*------------------------------------------------------------------
  Root-motion neutraliser  (fixes the body spinning / drifting when the
  clip changes idle <-> walk <-> run)

  - animated position / rotation on the NON-bone parents of the skeleton
    (Armature, wrapper nodes) are removed
  - root bone (Hips) position : x / z locked to the first clip's first frame (y is kept)
  - root bone (Hips) rotation : locked to the first clip's first frame
    (set LOCK_ROOT_ROTATION = false to keep the pelvis sway)
------------------------------------------------------------------*/
const LOCK_ROOT_ROTATION = true;

const splitTrackName = (name) => {
  const i = name.indexOf('.');
  return i < 0 ? [name, ''] : [name.slice(0, i), name.slice(i + 1)];
};

const neutralizeRootMotion = (THREE, model, clips) => {
  const clean = (n) =>
    THREE.PropertyBinding && THREE.PropertyBinding.sanitizeNodeName
      ? THREE.PropertyBinding.sanitizeNodeName(n)
      : n.replace(/\s/g, '_').replace(/[\[\].:\/]/g, '');

  const rootBones = [];
  model.traverse((o) => {
    if (o.isBone && !(o.parent && o.parent.isBone)) rootBones.push(o);
  });
  if (!rootBones.length) return;

  const rootNames = new Set(rootBones.map((b) => clean(b.name)));
  const rigidNames = new Set();
  rootBones.forEach((b) => {
    for (let a = b.parent; a && a !== model; a = a.parent) rigidNames.add(clean(a.name));
  });

  const first = {};
  const removed = [];
  const locked = [];

  clips.forEach((clip) => {
    clip.tracks.forEach((t) => {
      const [, p] = splitTrackName(t.name);
      if (p !== 'scale') return;
      const lo = Math.min(...t.values);
      const hi = Math.max(...t.values);
      if (lo < 0.99 || hi > 1.01) console.log('[scale]', clip.name, t.name, lo.toFixed(3), hi.toFixed(3));
      console.log('[tracks]', clip.name, clip.tracks.length);
    });

    clip.tracks = clip.tracks.filter((t) => {
      const [node, prop] = splitTrackName(t.name);
      const rigid =
        rigidNames.has(node) &&
        (prop === 'position' || prop === 'quaternion' || prop === 'rotation' || prop === 'scale');
      if (rigid) removed.push(clip.name + ':' + t.name);
      return !rigid;
    });

    clip.tracks.forEach((t) => {
      const [node, prop] = splitTrackName(t.name);
      if (!rootNames.has(node)) return;
      const v = t.values;

      if (prop === 'position') {
        if (!first[t.name]) first[t.name] = [v[0], v[2]];
        const f = first[t.name];
        for (let i = 0; i < v.length; i += 3) {
          v[i] = f[0];
          v[i + 2] = f[1];
        }
        locked.push(clip.name + ':' + t.name);
      } else if (prop === 'scale') {
        if (!first[t.name]) first[t.name] = [v[0], v[1], v[2]];
        const f = first[t.name];
        for (let i = 0; i < v.length; i += 3) {
          v[i] = f[0];
          v[i + 1] = f[1];
          v[i + 2] = f[2];
        }
        locked.push(clip.name + ':' + t.name);
      } else if (LOCK_ROOT_ROTATION && prop === 'quaternion') {
        if (!first[t.name]) first[t.name] = [v[0], v[1], v[2], v[3]];
        const f = first[t.name];
        for (let i = 0; i < v.length; i += 4) {
          v[i] = f[0];
          v[i + 1] = f[1];
          v[i + 2] = f[2];
          v[i + 3] = f[3];
        }
        locked.push(clip.name + ':' + t.name);
      }
    });

    clip.resetDuration();
  });

  console.info('[rootmotion]', { roots: [...rootNames], rigid: [...rigidNames], removed, locked });
};

export const PRISONER_RANGES = { idle: [1, 108], walk: [110, 180], run: [182, 242] , turn180 : [244 , 263]};
export const POLICE_RANGES = { idle: [1, 115], walk: [150, 183], run: [183, 218], turn180: [218, 237] };

export const setupSubclips = (ref, ranges = PRISONER_RANGES) => {
  const THREE = window.AFRAME.THREE;
  const el = ref?.current;
  if (!el) return false;

  const model = el.getObject3D('mesh');
  if (!model) return false;
  if (model.userData.clipsReady) return true;

  const gltfComponent = el.components['gltf-model'];
  const animations =
    gltfComponent?.model?.animations ?? model.animations;

  if (!animations || animations.length === 0) return false;

  const mainClip = animations[0];
  const FPS = 30;

  const clips = Object.entries(ranges).map(([name, [from, to]]) =>
    THREE.AnimationUtils.subclip(mainClip, name, from, to, FPS)
  );

  neutralizeRootMotion(THREE, model, clips);

  model.animations = clips;

  if (gltfComponent?.model) {
    gltfComponent.model.animations = clips;
  }

  model.userData.clipsReady = true;

  return true;
};

/* setAnimation is called every frame by the game loop: only touch the
   animation-mixer when the clip really changes (no per-frame setAttribute,
   no timers, no console spam). */
const currentClip = new WeakMap();

export const setAnimation = (ref, clipName, crossFade = 0.2, ranges) => {
  const targetEntity = ref?.current;
  if (!targetEntity) return;

  if (!setupSubclips(ref, ranges)) return;

  const model = targetEntity.getObject3D('mesh');
  const state = currentClip.get(targetEntity);
  if (state && state.model === model && state.clip === clipName) return;
  currentClip.set(targetEntity, { model, clip: clipName });

  targetEntity.setAttribute('animation-mixer', {
    clip: clipName,
    crossFadeDuration: crossFade,
    loop: 'repeat',
  });
};

export function wallslimiter(object3D, objectBox, physics) {
  return (
    object3D.position.y < objectBox.max.y &&
    physics.nx > objectBox.min.x &&
    physics.nx < objectBox.max.x &&
    physics.nz > objectBox.min.z &&
    physics.nz < objectBox.max.z
  );
}

export function NpcMovement(npcmovestates, object3D, Aside, Bside, startnpc, endnpc, npcSpeed, dt) {
  if (!npcmovestates.firstdone) {
    if (object3D.position.x >= endnpc) {
      object3D.position.x = endnpc;
      object3D.rotation.y = Bside;
      npcmovestates.firstdone = true;
    } else {
      object3D.position.x += npcSpeed * dt;
      object3D.rotation.y = Aside;
    }
  } else {
    if (object3D.position.x <= startnpc) {
      object3D.position.x = startnpc;
      object3D.rotation.y = Aside;
      npcmovestates.firstdone = false;
    } else {
      object3D.position.x -= npcSpeed * dt;
      object3D.rotation.y = Bside;
    }
  }
}

export function GravityAndWithJump(landObjecthit, Objectref, physics, dt, GRAVITY, MAX_STEP) {
  const pos = Objectref.object3D.position;
  const nextVy = physics.vy - GRAVITY * dt;
  const nextY = pos.y + nextVy * dt;

  if (
    landObjecthit &&
    physics.vy <= 0 &&
    nextY - landObjecthit.point.y <= MAX_STEP
  ) {
    pos.y = landObjecthit.point.y;
    physics.vy = 0;
    physics.onGround = true;
  } else {
    physics.vy = nextVy;
    pos.y = nextY;
    physics.onGround = false;
  }
};

export function isPlayerInNpcFOV(THREE, npcObject, playerPos, fovDegrees = 90, maxDistance = 30) {
  const npcPos = npcObject.position;
  const dx = playerPos.x - npcPos.x;
  const dz = playerPos.z - npcPos.z;
  const distance = Math.hypot(dx, dz);

  if (distance > maxDistance) return false;

  const forward = new THREE.Vector3(Math.sin(npcObject.rotation.y), 0, Math.cos(npcObject.rotation.y)).normalize();
  const toPlayer = new THREE.Vector3(dx, 0, dz);

  if (toPlayer.lengthSq() === 0) return true;

  toPlayer.normalize();

  const dot = forward.dot(toPlayer);
  const halfFov = THREE.MathUtils.degToRad(fovDegrees / 2);

  return dot >= Math.cos(halfFov);
}

export function segmentIntersectsBox(THREE, from, to, box) {
  const dir = new THREE.Vector3().subVectors(to, from);
  const ray = new THREE.Ray(from, dir.clone().normalize());
  const hit = new THREE.Vector3();

  if (!ray.intersectBox(box, hit)) return false;

  return hit.distanceTo(from) < dir.length() - 0.15;
}

export function hasLineOfSight(THREE, fromPos, toPos, boxes, heights = [0.3, 1.0, 1.6]) {
  for (const h of heights) {
    const from = new THREE.Vector3(fromPos.x, fromPos.y + h, fromPos.z);
    const to = new THREE.Vector3(toPos.x, toPos.y + h, toPos.z);
    const blocked = boxes.some((box) => segmentIntersectsBox(THREE, from, to, box));

    if (!blocked) return true;
  }

  return false;
}

/*------------------------------------------------------------------
  spawnNpc - brand-new NPC cloned from an already loaded animated model.
  sourceRef : ref of the entity that already ran setupSubclips (chooseref)
  returns   : { el, mesh, mixer, play, dispose }  (this object IS the NPC "ref")
------------------------------------------------------------------*/
export const spawnNpc = (THREE, sourceRef, sceneEl, { x, y, z, yaw = 0, scale = 0.9, clip = 'idle', patrol = null }, ranges) => {
  const src = sourceRef?.current?.getObject3D('mesh');
  if (!src || !sceneEl || (ranges !== false && !setupSubclips(sourceRef, ranges)) || !src.animations?.length) return null; // ranges === false -> use the model's own clips (no subclips)

  const mesh = cloneSkinned(src);
  mesh.animations = src.animations;

  const mixer = new THREE.AnimationMixer(mesh);
  const actions = {};
  src.animations.forEach((c) => {
    actions[c.name] = mixer.clipAction(c);
  });

  let current = null;
  const play = (name, fade = 0.2) => {
    const next = actions[name];
    if (!next || next === current) return;
    next.reset().fadeIn(fade).play();
    if (current) current.fadeOut(fade);
    current = next;
  };

  play(actions[clip] ? clip : src.animations[0].name, 0);
  play(clip, 0);
  current.time = Math.random() * current.getClip().duration;
  mixer.update(0);

  mesh.updateMatrixWorld(true);
  mesh.traverse((o) => {
    if (o.isSkinnedMesh) o.skeleton.update();
  });
  const box = new THREE.Box3().setFromObject(mesh, true);
  const c = box.getCenter(new THREE.Vector3());
  mesh.position.x -= c.x;
  mesh.position.y -= box.min.y;
  mesh.position.z -= c.z;

  const el = document.createElement('a-entity');
  el.setAttribute('position', { x, y, z });
  el.setAttribute('rotation', { x: 0, y: yaw, z: 0 });
  el.setAttribute('scale', { x: scale, y: scale, z: scale });
  sceneEl.appendChild(el);
  el.setObject3D('mesh', mesh);

  return {
    el,
    mesh,
    mixer,
    play,
    patrolCfg: patrol,
    spawn: { x, y, z, yaw, scale, clip },
    physics: { vy: 0, onGround: false },
    dispose: () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(mesh);
      el.remove();
    },
  };
};

/* idle -> turn180 -> walk(walkDistance) -> idle -> turn180 -> walk ... بدون نهاية
   بتنادى كل frame. cfg: { walkDistance (متر), walkSpeed (متر/ثانية), idleTime (ثواني) } */
const TURN_DIR = 1; // خليها -1 إذا شكل الدوران معكوس
export const npcPatrol = (npc, dt, { walkDistance = 8, walkSpeed = 1.2, idleTime = 3, nightYaw } = {}) => {
  if (!npc.patrolState && nightYaw !== undefined) npc.el.object3D.rotation.y = (nightYaw * Math.PI) / 180;
  const s = (npc.patrolState = npc.patrolState || { phase: 'idle', t: 0, walked: 0, yaw0: 0, turnDur: 0 });
  const o = npc.el.object3D;
  s.t += dt;

  if (s.phase === 'idle') {
    if (s.t < idleTime) return;
    s.phase = 'turn';
    s.t = 0;
    s.yaw0 = o.rotation.y;
    s.turnDur = npc.mesh.animations.find((c) => c.name === 'turn180').duration;
    
  } else if (s.phase === 'turn') {
    o.rotation.y = s.yaw0 + TURN_DIR * Math.PI * Math.min(s.t / s.turnDur, 1);
    if (s.t < s.turnDur) return;
    s.phase = 'walk';
    s.t = 0;
    s.walked = 0;
    npc.play('walk');
  } else {
    const step = Math.min(walkSpeed * dt, walkDistance - s.walked);
    o.position.x += Math.sin(o.rotation.y) * step;
    o.position.z += Math.cos(o.rotation.y) * step;
    s.walked += step;
    if (s.walked < walkDistance) return;
    s.phase = 'idle';
    s.t = 0;
    npc.play('idle');
  }
};

/*------------------------------------------------------------------
  spawnDoor - brand-new static door cloned from an already loaded model
  (same idea as spawnNpc, nothing animated: geometry + materials are shared).
  sourceRef : ref of the entity that holds the door glb (celldoorref)
  spawn     : { x, y, z, yaw, scale, ... }  x / z = centre, y = bottom of the door
  returns   : { el, mesh, spawn, dispose }
  Open a door = hide it (el.object3D.visible = false), same as the cell door.
------------------------------------------------------------------*/
export const spawnDoor = (THREE, sourceRef, sceneEl, spawn) => {
  const { x, y, z, yaw = 0, scale = 1, scaleX = scale, scaleY = scale, scaleZ = scale } = spawn;
  const src = sourceRef?.current?.getObject3D('mesh');
  if (!src || !sceneEl) return null;

  const mesh = src.clone(true);
  mesh.visible = true;
  mesh.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(mesh);
  const c = box.getCenter(new THREE.Vector3());
  mesh.position.x -= c.x;
  mesh.position.y -= box.min.y;
  mesh.position.z -= c.z;

  const el = document.createElement('a-entity');
  el.setAttribute('position', { x, y, z });
  el.setAttribute('rotation', { x: 0, y: yaw, z: 0 });
    el.setAttribute('scale', { x: scaleX, y: scaleY, z: scaleZ });
  sceneEl.appendChild(el);
  el.setObject3D('mesh', mesh);

  /* A-Frame applies the attributes a moment later, the collision boxes need the
     final transform right now, so it is also written straight on the object3D */
  el.object3D.position.set(x, y, z);
  el.object3D.rotation.set(0, THREE.MathUtils.degToRad(yaw), 0);
    el.object3D.scale.set(scaleX, scaleY, scaleZ);
  el.object3D.updateMatrixWorld(true);

  return {
    el,
    mesh,
    spawn,
    dispose: () => el.remove(),
  };
};

export const sleepnpcs = [];

export const spawnSleep = (THREE, sourceRef, sceneEl, { x, y, z, yaw = 0, scale = 1, clip = 'sleep' }) => {
  const src = sourceRef?.current?.getObject3D('mesh');
  if (!src || !sceneEl || !src.animations?.length) return null;

  const mesh = cloneSkinned(src);
  mesh.animations = src.animations;

  const mixer = new THREE.AnimationMixer(mesh);
  const action = mixer.clipAction(src.animations.find((c) => c.name === clip) || src.animations[0]);
  action.play();
  action.time = Math.random() * action.getClip().duration;
  mixer.update(0);

  const el = document.createElement('a-entity');
  el.setAttribute('position', { x, y, z });
  el.setAttribute('rotation', { x: 0, y: yaw, z: 0 });
  el.setAttribute('scale', { x: scale, y: scale, z: scale });
  sceneEl.appendChild(el);
  el.setObject3D('mesh', mesh);

  return {
    el,
    mesh,
    mixer,
    dispose: () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(mesh);
      el.remove();
    },
  };
};

/*------------------------------------------------------------------
  spawnLight - ضوء دوّار (X) + beam بينزلق على z مع الدوران
  lightSrcRef / fxSrcRef : ref لـ lightref و lightEffectref (مصدر الـ glb)
  cfg : {
    x, y, z, yaw        موقع ودوران الضوء
    fx: {x, y, z}       موقع الـ beam عند البداية (z = نقطة الصفر)
    xMin, xMax          زاوية الدوران على X بالدرجات
    speed               درجة/ثانية
    zPerDeg, maxTravel  كل 1° = zPerDeg على z، وأقصى مسافة بالـ blocks
    fxEnd: {x, y, z}    (اختياري) موقع الـ beam بآخر الدوران، بيتحرك خط مستقيم من fx لـ fxEnd
    swing               'x' (الافتراضي، فوق/تحت) | 'y' (يمين/شمال، xMin/xMax بتصير زاوية yaw وبتحل مكان yaw) | 'z'
    zDir                -1 = z بتنقص (الافتراضي) ، 1 = بتزيد
    respawn {x,y,z}     وين يرجع اللاعب لما ينصاب
    cooldown            ثواني بين إصابة وإصابة
  }
------------------------------------------------------------------*/
export const spawnLight = (THREE, lightSrcRef, fxSrcRef, sceneEl, cfg ) => {
  const {
    x, y, z, yaw = 0,
    fx, fxEnd,
    xMin = -90, xMax = -30, speed = 15,
    zPerDeg = 0.5, maxTravel = 10, zDir = -1, axis = 'z', reverse = false, swing = 'x',
    tilt = 0,
    afterEscape = false,
    respawn, cooldown = 2,
  } = cfg;

  const lightSrc = lightSrcRef?.current?.getObject3D('mesh');
  const fxSrc = fxSrcRef?.current?.getObject3D('mesh');
  if (!lightSrc || !fxSrc || !sceneEl) return null;

  // clone بدون re-center، عشان يدور حول الـ pivot الأصلي للموديل
  const make = (src, p, yawDeg) => {
    const mesh = src.clone(true);
    mesh.visible = true;
    const el = document.createElement('a-entity');
    el.setAttribute('position', { x: p.x, y: p.y, z: p.z });
    el.setAttribute('rotation', { x: 0, y: yawDeg, z: 0 });
    sceneEl.appendChild(el);
    el.setObject3D('mesh', mesh);
    // A-Frame بيطبق الـ attributes بعد شوي، فنكتبها مباشرة كمان
    el.object3D.position.set(p.x, p.y, p.z);
    el.object3D.rotation.set(0, THREE.MathUtils.degToRad(yawDeg), 0);
    return { el, mesh };
  };

  const light = make(lightSrc, { x, y, z }, yaw);
  const beam = make(fxSrc, fx, 0);
    const rMin = THREE.MathUtils.degToRad(xMin);
  const rMax = THREE.MathUtils.degToRad(xMax);
  light.el.object3D.rotation[swing] = reverse ? rMax : rMin;

if (swing === 'y') {              
  light.el.object3D.rotation.order = 'YXZ';
  light.el.object3D.rotation.x = THREE.MathUtils.degToRad(tilt);
}

  return {
    el: light.el,
    fxEl: beam.el,
    fxMesh: beam.mesh,
    fx, fxEnd, respawn, cooldown, axis, speed: THREE.MathUtils.degToRad(speed),
     xMin: rMin, xMax: rMax, reverse, swing,
     tilt: THREE.MathUtils.degToRad(tilt),
    zPerDeg, maxTravel, zDir,
    dir: 1, cool: 0, travel: -1, box: null,
    locked: afterEscape, afterEscape,
    dispose: () => { light.el.remove(); beam.el.remove(); },
  };
};

// بتنادى كل frame
export const updateLight = (THREE, l, dt) => {
  const k = l.swing;
  const r = l.el.object3D.rotation;
  if (l.swing === 'y') {        // tilt: A-Frame resets rotation.x after attach, so it is re-applied every frame
    r.order = 'YXZ';
    r.x = l.tilt;
  }
  if (r[k] < l.xMin || r[k] > l.xMax) r[k] = l.xMin;
  r[k] += l.dir * l.speed * dt;
  if (r[k] >= l.xMax) { r[k] = l.xMax; l.dir = -1; }
  else if (r[k] <= l.xMin) { r[k] = l.xMin; l.dir = 1; }
  const deg = THREE.MathUtils.radToDeg(l.reverse ? l.xMax - r[k] : r[k] - l.xMin);
  // fxEnd: the beam slides in a straight line from fx (start of the swing) to fxEnd (end of the swing)
  const travel = l.fxEnd ? deg / Math.max(THREE.MathUtils.radToDeg(l.xMax - l.xMin), 1e-6) : Math.min(deg * l.zPerDeg, l.maxTravel);
  if (l.fxEnd) l.fxEl.object3D.position.set(
    l.fx.x + (l.fxEnd.x - l.fx.x) * travel,
    l.fx.y + (l.fxEnd.y - l.fx.y) * travel,
    l.fx.z + (l.fxEnd.z - l.fx.z) * travel
  );
  else l.fxEl.object3D.position[l.axis] = l.fx[l.axis] + l.zDir * travel;
  if (travel !== l.travel) { l.travel = travel; l.box = null; } // الـ box بينحسب من جديد
};

export const resetLight = (l) => {
  l.el.object3D.rotation[l.swing] = l.reverse ? l.xMax : l.xMin;
  l.dir = l.reverse ? -1 : 1;
  l.travel = -1; l.box = null; l.cool = 0;
  l.fxEl.object3D.position.set(l.fx.x, l.fx.y, l.fx.z);
};

// true إذا الـ beam لمس اللاعب (وبيبدأ الـ cooldown)
export const lightHitsPlayer = (THREE, l, playerBox, dt) => {
  l.cool -= dt;
  if (l.cool > 0 || !l.fxEl.object3D.visible) return false;
  if (!l.box) {
    l.fxEl.object3D.updateMatrixWorld(true);
    l.box = new THREE.Box3().setFromObject(l.fxMesh);
  }
  if (!l.box.intersectsBox(playerBox)) return false;
  l.cool = l.cooldown;
  return true;
};