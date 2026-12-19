'use client';
import { quest } from '@/app/_utils/quest';
import { mouseCamera } from '@/app/_utils/mouseCamera';

import { useEffect } from 'react';
import * as THREE from 'three';
import {
  approach, blockedAt, clamp, crawlVolumeAt, createGameState, insideZone,
  rayBox, spaceAt, toScenePos, toUnityPos,
} from '@/app/_utils/oneRoom/logic';
import { buildWorld, disposeWorld, getFloor, poseObject } from '@/app/_utils/oneRoom/world';

const KEY_LABELS = { spoon: 'Spoon', key_locker: 'Locker key', key_roof: 'Roof key' };
const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD']);
const DESKTOP_HINTS = {
  'Hold the spoon\'s handle end to the grille\'s lower screw and pull the trigger.':
    'With the spoon in your inventory, look at the vent grille and pull the right trigger.',
};

function createAudio(data) {
  const loops = new Map();
  const effects = new Set();
  let narration = null;

  function clip(url, volume = 1, loop = false) {
    const audio = new Audio(url);
    audio.volume = clamp(volume, 0, 1);
    audio.loop = loop;
    return audio;
  }

  function play(audio) {
    audio.play().catch(() => {});
  }

  function effect(url, volume) {
    if (!url) return null;
    const audio = clip(url, volume);
    effects.add(audio);
    const remove = () => effects.delete(audio);
    audio.addEventListener('ended', remove, { once: true });
    audio.addEventListener('error', remove, { once: true });
    play(audio);
    return audio;
  }

  return {
    effect,
    event(id) {
      const config = data.clips[data.events[id]];
      if (config) effect(config.url, config.volume);
    },
    enter(space) {
      const config = data.spaces[space] ?? {};
      const active = new Set([config.music, config.ambience].filter(Boolean));
      for (const [id, audio] of loops) {
        if (!active.has(id)) audio.pause();
      }
      for (const id of active) {
        const config = data.clips[id];
        if (!config) continue;
        if (!loops.has(id)) loops.set(id, clip(config.url, config.volume, true));
        play(loops.get(id));
      }
    },
    narrate(url) {
      narration?.pause();
      effects.delete(narration);
      narration = url ? effect(url, data.narrationVolume) : null;
    },
    pause() {
      loops.forEach((audio) => audio.pause());
      narration?.pause();
      effects.delete(narration);
      narration = null;
    },
    dispose() {
      loops.forEach((audio) => audio.pause());
      effects.forEach((audio) => audio.pause());
      loops.clear();
      effects.clear();
    },
  };
}

export function useOneRoomLoop({ hostRef, data, apiRef, lowMemory, touchInput }) {
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !data) return;

    const config = data.player;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, 1, config.nearClip, config.farClip);
    camera.rotation.order = 'YXZ';
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !lowMemory, powerPreference: 'high-performance' });
    } catch {
      apiRef.current.onError('WebGL could not start. Open One Room on a device with hardware acceleration.');
      return;
    }
    const canvas = renderer.domElement;
    Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%' });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !lowMemory;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(canvas);

    const spawn = data.spaces[data.game.startSpace].spawn;
    const feet = new THREE.Vector3().fromArray(toScenePos(spawn.position));
    const keys = new Set();
    const owned = new Map();
    const direction = new THREE.Vector3();
    const orderedSpaces = { spaces: [...data.game.spaces].reverse() };
    const crawlVolumes = Object.values(data.spaces).flatMap((space) => space.crawlVolumes);
    const animations = new Set();
    const pickupKeys = [];
    let touchMode = false;
    const cluesByObject = new Map();
    const audio = createAudio(data.audio);
    const world = { entities: [], collision: [], showNearby: null };
    let yaw = THREE.MathUtils.degToRad(-spawn.rotation[1]);
    let pitch = THREE.MathUtils.degToRad(-spawn.rotation[0]);
    let eyeHeight = config.eyeHeight;
    let crouch = false;
    let phase = 'loading';
    let previousFrame = 0;
    let warning = false;
    let timeShown = null;
    let promptShown = null;
    let noteOpen = false;
    let target = null;
    let active = true;
    let hasWorld = false;
    let frameId = null;
    let redraw = true;
    let retarget = true;
    let width = 0;
    let height = 0;
    let resolution = 1;
    let frameSamples = 0;
    let measuredMs = 0;
    let renderedPreviousFrame = false;
    let lastRender = -Infinity;

    const rig=new THREE.Group(),base=new THREE.Group();
    scene.add(rig);rig.add(base);base.add(camera);
    let vr;
    const emit = (name, ...args) => apiRef.current[name]?.(...args);
    const changePhase = (next, details) => {
      phase = next;
      emit('onPhase', next, details);
      requestFrame();
    };

    function closeNote() {
      if (!noteOpen) return;
      noteOpen = false;
      audio.narrate(null);
      emit('onNote', null);
    }

    const state = createGameState(data.game, {
      step: showStep,
      space(id) {
        emit('onSpace', id);
        if (phase === 'playing') audio.enter(id);
      },
      escaped: () => finish('won'),
      timeUp: () => finish('lost'),
    });

    function showStep() {
      emit('onStep', {
        current: state.currentStep()?.description,
        total: data.game.steps.length,
        done: state.stepsDone(),
      });
    }

    function finish(result) {
      keys.clear();
      closeNote();
      changePhase('ended', {
        result,
        elapsed: data.game.timeLimitSeconds - state.timeRemaining,
        steps: state.stepsDone(),
        stepsTotal: data.game.steps.length,
        clues: state.cluesFound(),
        cluesTotal: data.game.clues.length,
      });
      audio.pause();
      audio.event(result === 'won' ? 'success' : 'failure');
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    }

    function requestFrame() {
      if (!vr?.active && active && hasWorld && frameId === null) frameId = requestAnimationFrame(frame);
    }

    function fitRenderBuffer() {
      const pixelLimit = lowMemory ? 1280 * 720 : 1920 * 1080;
      const ratio = Math.min(window.devicePixelRatio || 1, lowMemory ? 1 : 1.25, Math.sqrt(pixelLimit / (width * height)));
      renderer.setDrawingBufferSize(width, height, ratio * resolution);
      redraw = true;
    }

    function resize() {
      const nextWidth = Math.max(1, host.clientWidth);
      const nextHeight = Math.max(1, host.clientHeight);
      if(vr?.active)return;
      if (width === nextWidth && height === nextHeight) return;
      width = nextWidth;
      height = nextHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      fitRenderBuffer();
      requestFrame();
    }

    function adjustResolution(elapsed, drew) {
      // Ignore idle periods. The refresh interval only measures drawing cost while
      // two successive frames actually needed a new image.
      if (!drew || !renderedPreviousFrame || elapsed <= 0) {
        frameSamples = 0;
        measuredMs = 0;
        return;
      }
      measuredMs += Math.min(elapsed * 1000, 100);
      frameSamples += 1;
      if (frameSamples < 45) return;
      const average = measuredMs / frameSamples;
      const next = average > 25
        ? Math.max(0.65, resolution - 0.1)
        : average < 18
          ? Math.min(1, resolution + 0.05)
          : resolution;
      frameSamples = 0;
      measuredMs = 0;
      if (next === resolution) return;
      resolution = next;
      fitRenderBuffer();
    }

    function pause() {
      if (phase !== 'playing') return;
      keys.clear();
      closeNote();
      state.setRunning(false);
      audio.pause();
      changePhase('paused');
    }

    function beginPlay() {
      emit('onError', null);
      previousFrame = 0;
      renderedPreviousFrame = false;
      retarget = true;
      state.setRunning(true);
      changePhase('playing');
      audio.enter(state.currentSpace);
      audio.event('uiClick');
    }

    function start() {
      if (phase !== 'ready' && phase !== 'paused') return;
      beginPlay();
      mouse.request();
    }

    function rotateLook(x, y, sensitivity) {
      if (phase !== 'playing' || noteOpen) return;
      yaw -= x * sensitivity;
      pitch = clamp(pitch - y * sensitivity, -1.52, 1.52);
    }

    const look = (event) => {
      if (!touchInput.current.enabled) rotateLook(event.movementX, event.movementY, 0.002);
    };
    const touchLook = (x, y) => rotateLook(x, y, 0.005);
    touchInput.current.look = touchLook;

    function reveal(entity) {
      for (const clue of cluesByObject.get(entity.def.id) ?? []) {
        if (clue.space !== entity.space || clue.collected) continue;
        clue.group.visible = entity.open;
        if (entity.def.interactable.slide) {
          // The clue slides with the drawer; store its authored closed pose once.
          clue.group.position.copy(entity.group.position).sub(entity.closedPosition).add(clue.closedPosition);
          clue.group.updateMatrixWorld(true);
          const [x, y, z] = clue.group.position.toArray();
          clue.boxes = [{ minX: x - 0.085, maxX: x + 0.085, minY: y - 0.045, maxY: y + 0.07, minZ: z - 0.085, maxZ: z + 0.085 }];
        }
      }
    }

    function use(entity) {
      if (noteOpen) {
        closeNote();
        return;
      }
      if (!entity || !entity.group.visible) return;
      if (entity.clue) {
        const clue = entity.clue;
        const first = !entity.read;
        entity.read = true;
        state.reportClue(clue.id);
        if (first) audio.effect(clue.sound, 0.72);
        if (clue.kind === 'note') {
          noteOpen = true;
          emit('onNote', clue.note);
          audio.narrate(clue.narration);
        } else {
          owned.set(clue.keyId, KEY_LABELS[clue.keyId] ?? clue.keyId);
          entity.collected = true;
          entity.group.visible = false;
          redraw = retarget = true;
          renderer.shadowMap.needsUpdate = true;
          emit('onInventory', Array.from(owned, ([id, label]) => ({ id, label })));
          emit('onMessage', 'Picked up ' + owned.get(clue.keyId));
        }
        return;
      }

      const inter = entity.def.interactable;
      if (!inter) return;
      const lock = inter.lock;
      if (lock && !state.isLockOpen(lock.lockId)) {
        if (!owned.has(lock.acceptsKey)) {
          audio.event('reject');
          emit('onWrongKey', config.wrongKey);
          emit('onMessage', 'Locked');
          return;
        }
        state.reportLock(lock.lockId);
        audio.event('unlock');
      } else {
        audio.event('uiClick');
      }
      entity.open = !entity.open;
      redraw = retarget = true;
      if (inter.type === 'movable') {
        entity.amount = Number(entity.open);
        poseObject(entity);
        updateCollision();
      } else {
        animations.add(entity);
      }
      reveal(entity);
    }

    function keyDown(event) {
      if (event.code === 'Escape' && phase === 'playing') {
        pause();
        mouse.release();
        return;
      }
      if (phase !== 'playing') return;
      const { code } = event;
      if (MOVE_KEYS.has(code)) {
        event.preventDefault();
        keys.add(code);
        return;
      }
      if (code === 'Space' || code === 'KeyE' || code === 'KeyC' || code === 'KeyH') event.preventDefault();
      if (event.repeat) return;
      if (code === 'KeyE') {if(vr?.active&&!noteOpen)updateTarget();use(target);}
      if (code === 'Space' && noteOpen) closeNote();
      if (code === 'KeyC' && !noteOpen) crouch = !crouch;
      if (code === 'KeyH' && !noteOpen) {
        const hint = state.nextHint();
        if (hint) {
          emit('onHint', { ...hint, text: DESKTOP_HINTS[hint.text] ?? hint.text });
          audio.effect(data.audio.hint, 0.65);
        }
      }
    }

    function keyUp(event) {
      keys.delete(event.code);
    }

    function blur() {
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      pause();
    }

    function isCrawling() {
      const p = toUnityPos(feet.toArray());
      return crouch || !!crawlVolumeAt(crawlVolumes, p);
    }

    function move(dt) {
      const { x, z } = touchInput.current;
      const forward = clamp(Number(keys.has('KeyW')) - Number(keys.has('KeyS')) - z, -1, 1);
      const right = clamp(Number(keys.has('KeyD')) - Number(keys.has('KeyA')) + x, -1, 1);
      const crawling = isCrawling();
      const height = crawling ? config.crawl.eyeHeight : config.eyeHeight;
      eyeHeight = approach(eyeHeight, height, (config.eyeHeight - config.crawl.eyeHeight) * dt / config.crawl.transitionSeconds);
      if (noteOpen || (!forward && !right)) return;
      const speed = crawling ? config.crawl.speed : config.moveSpeed;
      const step = dt * (vr?.active?(crawling?Math.min(1.85,speed):touchInput.current.running?3.5:2.35):speed) / Math.max(1, Math.hypot(forward, right));
      const dx = (Math.cos(yaw) * right - Math.sin(yaw) * forward) * step;
      const dz = (-Math.sin(yaw) * right - Math.cos(yaw) * forward) * step;
      for (const [x, z] of [[dx, 0], [0, dz]]) {
        if (!x && !z) continue;
        const nextX = feet.x + x;
        const nextZ = feet.z + z;
        const floor = getFloor(world.floors, nextX, nextZ, feet.y, config.stepOffset);
        if (!Number.isFinite(floor) || floor < feet.y - 0.42) continue;
        if (blockedAt(nextX, nextZ, config.radius, floor + 0.032, floor + height + 0.065, world.collision)) continue;
        feet.set(nextX, floor, nextZ);
      }
    }

    function updateSpace() {
      const p = toUnityPos(feet.toArray());
      p[1] += 0.1;
      // The broad Cell bounds overlap the vent exit. Use the narrower playable
      // Guard Station/Roof regions first when crossing that overlap.
      const id = spaceAt(orderedSpaces, p);
      state.reportSpace(id);
      for (const zone of data.spaces[state.currentSpace].zones) {
        if (insideZone(zone, p)) state.reportZone(zone.id);
      }
    }

    // A small near-miss on the drawer or shelf should still select a visible key.
    function nearbyKey(origin, ray) {
      let best = null;
      let bestCos = Math.cos(7 * Math.PI / 180);
      for (const { entity } of pickupKeys) {
        if (entity.collected || !entity.group.visible || !entity.group.parent.visible) continue;
        const p = entity.group.position;
        const delta = [p.x - origin[0], p.y + 0.025 - origin[1], p.z - origin[2]];
        const length = Math.hypot(...delta);
        if (length < 0.005 || length > config.reach) continue;
        const aim = delta.map(n => n / length);
        const cos = aim[0] * ray[0] + aim[1] * ray[1] + aim[2] * ray[2];
        if (cos < bestCos || length * Math.sqrt(Math.max(0, 1 - cos * cos)) > 0.16) continue;
        const blocked = world.entities.some(other => other !== entity && other.group.visible &&
          other.boxes.some(box => {
            const hit = rayBox(origin, aim, box, length);
            return hit !== null && hit > 0.005 && hit < length - 0.002;
          }));
        if (!blocked) {
          best = entity;
          bestCos = cos;
        }
      }
      return best;
    }

    function updateTarget() {
      const origin = (vr?.ray?.origin || camera.position).toArray();
      if(vr?.ray)direction.copy(vr.ray.direction);else camera.getWorldDirection(direction);
      const ray = direction.toArray();
      let distance = config.reach;
      target = null;
      for (const entity of world.entities) {
        if (!entity.group.visible) continue;
        for (const box of entity.boxes) {
          if (origin[0] + distance < box.minX || origin[0] - distance > box.maxX ||
              origin[1] + distance < box.minY || origin[1] - distance > box.maxY ||
              origin[2] + distance < box.minZ || origin[2] - distance > box.maxZ) continue;
          const hit = rayBox(origin, ray, box, distance);
          if (hit === null || hit <= 0.005 || hit >= distance) continue;
          distance = hit;
          target = entity.def.interactable || entity.clue ? entity : null;
        }
      }
      if (touchInput.current.enabled && !target?.clue) {
        target = nearbyKey(origin, ray) ?? target;
      }
      let label = null;
      if (target?.clue) label = target.clue.kind === 'note' ? 'Read note' : 'Pick up ' + KEY_LABELS[target.clue.keyId];
      if (target?.def.interactable) {
        label = target.open ? 'Close' : (target.def.interactable.prompt || 'Open');
        if (target.def.interactable.type === 'movable') label = target.open ? 'Put down' : 'Lift';
        const lock = target.def.interactable.lock;
        if (lock && !state.isLockOpen(lock.lockId)) label = owned.has(lock.acceptsKey) ? 'Unlock' : 'Check lock';
      }
      if (label !== promptShown) {
        promptShown = label;
        emit('onPrompt', label);
      }
    }

    function frame(stamp) {
      frameId = null;
      const elapsed = previousFrame ? (stamp - previousFrame) / 1000 : 0;
      previousFrame = stamp;
      if (phase === 'playing') {
        const dt = Math.min(elapsed, 0.05);
        if (animations.size && dt > 0) {
          for (const entity of animations) {
            const end = Number(entity.open);
            entity.amount = approach(entity.amount, end, dt * 4.8);
            poseObject(entity);
            reveal(entity);
            if (entity.amount === end) animations.delete(entity);
          }
          updateCollision();
        }
        const x = feet.x;
        const y = feet.y;
        const z = feet.z;
        move(dt);
        if (x !== feet.x || y !== feet.y || z !== feet.z) updateSpace();
        if(!location.search.includes('tools'))state.tick(elapsed);
        const shown = Math.ceil(state.timeRemaining);
        if (timeShown !== shown) {
          timeShown = shown;
          emit('onTime', shown);
        }
        if (shown <= 300 && !warning) {
          warning = true;
          audio.event('timeWarning');
        }
      }

      if (touchMode !== touchInput.current.enabled) {
        touchMode = touchInput.current.enabled;
        for (const { entity, scale } of pickupKeys) {
          entity.group.scale.copy(scale).multiplyScalar(touchMode ? 1.35 : 1);
          entity.group.updateMatrixWorld(true);
        }
        redraw = retarget = true;
      }
      const eyeY = feet.y + eyeHeight;
      if(vr?.active){
        rig.position.copy(feet);rig.rotation.y=yaw;
        base.position.y=eyeHeight-vr.neutralHeight;
        redraw=retarget=true;
      }else if (camera.position.x !== feet.x || camera.position.y !== eyeY || camera.position.z !== feet.z ||
          camera.rotation.x !== pitch || camera.rotation.y !== yaw) {
        camera.position.set(feet.x, eyeY, feet.z);
        camera.rotation.set(pitch, yaw, 0, 'YXZ');
        redraw = retarget = true;
      }
      if (phase === 'playing' && retarget && !noteOpen) {
        updateTarget();
        retarget = false;
      }
      // Limit GPU work in the low preset while input, physics and the clock
      // continue to run on the normal animation loop.
      if (phase === 'playing' && world.updateGuards?.(Math.min(elapsed, 0.1), camera)) redraw = true;
      const drew = vr?.active || redraw && (!lowMemory || phase !== 'playing' || stamp - lastRender >= 1000 / 30 - 1);
      if (drew) {
        redraw = false;
        lastRender = stamp;
        if (world.showNearby(state.currentSpace, feet)) renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, camera);
      }
      if (phase === 'playing') {
        if (!lowMemory) adjustResolution(elapsed, drew);
        requestFrame();
      }
      renderedPreviousFrame = drew;
    }

    function updateCollision() {
      redraw = retarget = true;
      renderer.shadowMap.needsUpdate = true;
      world.collision = world.entities.flatMap((entity) => {
        const inter = entity.def.interactable;
        if (entity.clue || entity.walkable || (inter?.type === 'movable' && (inter.mass < 1 || entity.open))) return [];
        return entity.boxes;
      });
    }

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    const mouse = mouseCamera(() => canvas,
      () => !touchInput.current.enabled && phase === 'playing' && !noteOpen, look, pause);
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', blur);
    const actions = { start, pause, use: () => {
      if (phase !== 'playing' || noteOpen) return;
      updateTarget();
      use(target);
    } };
    apiRef.current.actions = actions;

    vr=quest({
      renderer,base,room:true,input:touchInput.current,ready:()=>hasWorld,
      state:()=>({...apiRef.current.questState(),items:[...owned.keys()],height:eyeHeight}),
      turn:angle=>{rig.rotation.y=yaw+=angle},
      start:()=>{
        cancelAnimationFrame(frameId);frameId=null;rig.position.copy(feet);rig.rotation.y=yaw;
        camera.position.set(0,0,0);camera.rotation.set(0,0,0);
        if(phase!=='playing')start();
        renderer.setAnimationLoop((now,f)=>{if(f)vr.update(now,f)});
      },
      stop:()=>{
        renderer.setAnimationLoop(null);rig.position.set(0,0,0);rig.rotation.y=0;
        base.position.set(0,0,0);pause();redraw=true;requestFrame();
      },
      frame
    });
    buildWorld(scene, data, (progress) => active && emit('onLoading', progress), lowMemory).then((result) => {
      if (!active) {
        disposeWorld(scene);
        return;
      }
      world.entities = result.entities;
      world.showNearby = result.showNearby;
      world.updateGuards = result.updateGuards;
      world.floors = world.entities.filter((entity) => entity.floor);
      for (const entity of world.entities) {
        if (entity.def.interactable?.slide || entity.anchor?.revealedBy) {
          entity.closedPosition = entity.group.position.clone();
        }
        if (['key_locker', 'key_roof'].includes(entity.clue?.keyId)) {
          pickupKeys.push({ entity, scale: entity.group.scale.clone() });
        }
        const source = entity.anchor?.revealedBy;
        if (!source) continue;
        if (!cluesByObject.has(source)) cluesByObject.set(source, []);
        cluesByObject.get(source).push(entity);
      }
      updateCollision();
      hasWorld = true;
      state.reportSpace(data.game.startSpace);
      emit('onMissing', result.missing);
      emit('onTime', state.timeRemaining);
      showStep();
      changePhase('ready');
    }).catch((error) => {
      if (!active) {
        disposeWorld(scene);
        return;
      }
      emit('onError', error.message || 'Could not load One Room.');
    });

    return () => {
      active = false;vr?.dispose();renderer.setAnimationLoop(null);
      cancelAnimationFrame(frameId);
      observer.disconnect();
      mouse.dispose();
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur);
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      if (touchInput.current.look === touchLook) touchInput.current.look = null;
      if (apiRef.current.actions === actions) apiRef.current.actions = null;
      audio.dispose();
      renderer.dispose();
      canvas.remove();
      if (hasWorld) disposeWorld(scene);
    };
  }, [hostRef, data, apiRef, lowMemory, touchInput]);
}
