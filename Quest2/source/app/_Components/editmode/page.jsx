'use client';
import { useEffect, useReducer, useRef } from 'react';

/*
  EDIT MODE  (dev only)  -  move / rotate / scale any object with the arrow keys

  F2          : turn edit mode on / off
  Enter       : select the object under the crosshair
  Backspace   : deselect
  P / R / O   : mode = Position / Rotation / Scale
  Arrows      : position -> Left/Right = X , Up/Down = Z
                rotation -> Left/Right = Y , Up/Down = X
                scale    -> Up/Down = bigger / smaller
  PgUp/PgDn (or + / -) : position -> Y , rotation -> Z
  Shift       : step x10      Ctrl : step / 10
  C           : copy the values (spawn-table format + A-Frame attributes) to the clipboard + console
*/

const MODES = { position: 'POSITION', rotation: 'ROTATION', scale: 'SCALE' };
const BASE_STEP = { position: 0.05, rotation: 5, scale: 0.05 };
const HELP = {
  position: '←→ X    ↑↓ Z    +/- Y',
  rotation: '←→ Y    ↑↓ X    +/- Z',
  scale: '↑↓ bigger / smaller',
};

const AXES = {
  position: {
    ArrowLeft: ['x', -1], ArrowRight: ['x', 1],
    ArrowUp: ['z', -1], ArrowDown: ['z', 1],
    PageUp: ['y', 1], PageDown: ['y', -1],
  },
  rotation: {
    ArrowLeft: ['y', 1], ArrowRight: ['y', -1],
    ArrowUp: ['x', 1], ArrowDown: ['x', -1],
    PageUp: ['z', 1], PageDown: ['z', -1],
  },
  scale: {
    ArrowUp: ['s', 1], ArrowRight: ['s', 1], PageUp: ['s', 1],
    ArrowDown: ['s', -1], ArrowLeft: ['s', -1], PageDown: ['s', -1],
  },
};

const ALIAS = {
  Equal: 'PageUp', NumpadAdd: 'PageUp',
  Minus: 'PageDown', NumpadSubtract: 'PageDown',
};

const SKIP_IDS = new Set(['env-sky', 'walkref', 'camref', 'chooseref']);
const DEG = 180 / Math.PI;
const r = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

const nameOf = (el) => el.id || el.object3D.children[0]?.name || 'entity';

export default function EditMode() {
  const [, force] = useReducer((x) => x + 1, 0);
  const s = useRef({ on: false, el: null, mode: 'position', helper: null, msg: '' });

  useEffect(() => {
    // A-Frame is loaded later by useVRGameLoop (parent effect runs AFTER this one),
    // so THREE must be read lazily, not at mount time.
    const T = () => window.AFRAME.THREE;
    const st = s.current;
    let raycaster = null;
    const getScene = () => document.querySelector('a-scene');

    const isVisible = (o) => {
      for (; o; o = o.parent) if (!o.visible) return false;
      return true;
    };

    const entityOf = (o) => {
      for (; o; o = o.parent) if (o.el) return o.el;
      return null;
    };

    const isSkipped = (el) => {
      for (let n = el; n; n = n.parentElement) if (SKIP_IDS.has(n.id)) return true;
      return false;
    };

    const clearHelper = () => {
      if (!st.helper) return;
      st.helper.parent?.remove(st.helper);
      st.helper.geometry.dispose();
      st.helper.material.dispose();
      st.helper = null;
    };

    const setTarget = (el) => {
      clearHelper();
      st.el = el;
      st.msg = '';
      const scene = getScene();
      if (el && scene) {
        const h = new (T().BoxHelper)(el.object3D, 0xffd000);
        h.material.depthTest = false;
        h.renderOrder = 999;
        h.frustumCulled = false;
        scene.object3D.add(h);
        st.helper = h;
      }
      force();
    };

    const select = () => {
      const scene = getScene();
      const cam = scene?.camera;
      if (!scene || !cam) return;
      raycaster = raycaster || new (T().Raycaster)();
      raycaster.setFromCamera({ x: 0, y: 0 }, cam);
      const hits = raycaster.intersectObjects(scene.object3D.children, true);
      for (let i = 0; i < hits.length; i++) {
        const h = hits[i];
        if (!isVisible(h.object)) continue;
        const el = entityOf(h.object);
        if (!el || el.tagName === 'A-SCENE') continue;
        if (el.id === 'landref') break; // a wall / floor is in front of anything behind it
        if (isSkipped(el)) continue;
        setTarget(el);
        return;
      }
      st.msg = 'no object under the crosshair';
      force();
    };

    const nudge = (axis, sign, mult) => {
      const el = st.el;
      if (!el) return;
      const o = el.object3D;
      const d = sign * BASE_STEP[st.mode] * mult;

      if (st.mode === 'position') {
        o.position[axis] = r(o.position[axis] + d);
      } else if (st.mode === 'rotation') {
        o.rotation[axis] = (r(o.rotation[axis] * DEG + d, 2)) / DEG;
      } else {
        o.scale.multiplyScalar(1 + d);
      }

      o.updateMatrixWorld(true);
      st.helper?.update();
      st.msg = '';
      force();
    };

    const copy = () => {
      const el = st.el;
      if (!el) return;
      const o = el.object3D;
      const p = o.position;
      const rx = r(o.rotation.x * DEG, 2);
      const ry = r(o.rotation.y * DEG, 2);
      const rz = r(o.rotation.z * DEG, 2);
      const spawn = `{ x: ${r(p.x)}, y: ${r(p.y)}, z: ${r(p.z)}, yaw: ${ry}, scale: ${r(o.scale.x, 4)} }`;
      const attrs = `position: '${r(p.x)} ${r(p.y)} ${r(p.z)}', rotation: '${rx} ${ry} ${rz}', scale: '${r(o.scale.x, 4)} ${r(o.scale.y, 4)} ${r(o.scale.z, 4)}'`;
      const text = `// ${nameOf(el)}\n${spawn}\n${attrs}`;
      console.log('[editmode]\n' + text);
      try {
        navigator.clipboard?.writeText(text).catch(() => {});
      } catch {}
      st.msg = 'copied (clipboard + console)';
      force();
    };

    const toggle = () => {
      st.on = !st.on;
      if (!st.on) setTarget(null);
      st.msg = '';
      force();
    };

    const key = (e) => {
      if (e.code === 'F2') {
        e.preventDefault();
        if (!e.repeat) toggle();
        return;
      }
      if (!st.on) return;

      const code = ALIAS[e.code] ?? e.code;

      if (code === 'Enter') {
        e.preventDefault();
        if (!e.repeat) select();
        return;
      }
      if (code === 'Backspace') {
        e.preventDefault();
        if (!e.repeat) setTarget(null);
        return;
      }
      if (code === 'KeyP' || code === 'KeyR' || code === 'KeyO') {
        st.mode = code === 'KeyP' ? 'position' : code === 'KeyR' ? 'rotation' : 'scale';
        force();
        return;
      }
      if (code === 'KeyC' && !e.ctrlKey && !e.metaKey) {
        if (!e.repeat) copy();
        return;
      }

      const a = AXES[st.mode][code];
      if (a && st.el) {
        e.preventDefault();
        nudge(a[0], a[1], e.shiftKey ? 10 : e.ctrlKey ? 0.1 : 1);
      }
    };

    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      clearHelper();
    };
  }, []);

  const st = s.current;
  if (!st.on) return null;

  const el = st.el;
  const o = el?.object3D;

  return (
    <div style={{
      position: 'absolute', left: 24, bottom: 24, zIndex: 140, width: 310,
      pointerEvents: 'none', padding: '12px 16px',
      background: 'rgba(0, 0, 0, 0.78)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 106, 0, 0.35)',
      borderRadius: 10,
      fontFamily: "Consolas, 'Courier New', monospace",
      fontSize: 12, lineHeight: 1.6,
      color: 'rgba(255, 255, 255, 0.85)',
    }}>
      <div style={{ color: '#ff6a00', fontWeight: 700, letterSpacing: '0.12em', marginBottom: 6 }}>
        EDIT MODE · {MODES[st.mode]}
      </div>

      {el ? (
        <div style={{ marginBottom: 8 }}>
          <div style={{ color: '#ffd000' }}>{nameOf(el)}</div>
          <div>pos&nbsp;&nbsp;{r(o.position.x)}&nbsp;&nbsp;{r(o.position.y)}&nbsp;&nbsp;{r(o.position.z)}</div>
          <div>rot&nbsp;&nbsp;{r(o.rotation.x * DEG, 2)}&nbsp;&nbsp;{r(o.rotation.y * DEG, 2)}&nbsp;&nbsp;{r(o.rotation.z * DEG, 2)}</div>
          <div>scale&nbsp;{r(o.scale.x, 4)}</div>
        </div>
      ) : (
        <div style={{ marginBottom: 8, color: 'rgba(255,255,255,0.5)' }}>
          aim at an object and press [Enter]
        </div>
      )}

      {st.msg && <div style={{ color: '#2ecc71', marginBottom: 6 }}>{st.msg}</div>}

      <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11 }}>
        <div>{HELP[st.mode]}</div>
        <div>[P] position · [R] rotation · [O] scale</div>
        <div>[Shift] ×10 · [Ctrl] ÷10 · [C] copy</div>
        <div>[Enter] select · [Backspace] deselect · [F2] exit</div>
      </div>
    </div>
  );
}
