'use client';
import { useEffect, useRef } from 'react';
import { stepAt } from '@/app/_utils/missionLocations.js';

const R = 1.3; // visual radius of the marker (trigger radius is still STEP_RADIUS)
const MAT = 'shader: flat; color: #ffd23f; transparent: true; side: double; depthWrite: false; fog: false; blending: additive';
const PARTS = [
  { geometry: `primitive: cylinder; radius: ${R}; height: 3; openEnded: true; segmentsRadial: 40`, material: `${MAT}; opacity: 0.22`, position: '0 1.5 0' },
  { geometry: `primitive: ring; radiusInner: ${R - 0.2}; radiusOuter: ${R}; segmentsTheta: 48`, material: `${MAT}; opacity: 0.9`, position: '0 0.06 0', rotation: '-90 0 0' },
  { geometry: `primitive: circle; radius: ${R}; segments: 48`, material: `${MAT}; opacity: 0.18`, position: '0 0.05 0', rotation: '-90 0 0' },
];

const build = () => {
  const scene = document.getElementById('main');
  if (!scene?.hasLoaded) return null;
  const root = document.createElement('a-entity');
  scene.appendChild(root);
  PARTS.forEach((p) => {
    const part = document.createElement('a-entity');
    Object.entries(p).forEach(([k, v]) => part.setAttribute(k, v));
    root.appendChild(part);
  });
  return root;
};

/* yellow GTA-style marker in the 3D world on the current step of the active mission */
export default function MissionMarker({ getState }) {
  const get = useRef(getState);
  get.current = getState;

  useEffect(() => {
    let root = null;
    let raf;
    const frame = (t) => {
      raf = setTimeout(()=>frame(performance.now()),45);
      const { key, x, z, flags } = get.current();
      const loc = stepAt(key, x, z, flags);
      if (loc && !root) root = build();
      if (!root) return;
      root.object3D.visible = !!loc;
      if (!loc) return;
      const scale = 1 + 0.05 * Math.sin(t / 350);
      root.object3D.position.set(loc.x, 0, loc.z);
      root.object3D.scale.set(scale, 1, scale);
    };
    raf = setTimeout(()=>frame(performance.now()),45);
    return () => {
      clearTimeout(raf);
      root?.remove();
    };
  }, []);

  return null;
}
