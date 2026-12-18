'use client';
import { useEffect, useRef } from 'react';
import { MAP_BOUNDS, MAP_IMAGE, MISSION_LOCATIONS, stepOf } from '@/app/_utils/missionLocations.js';

const W = 260;
const { minX, maxX, minZ, maxZ } = MAP_BOUNDS;
const H = Math.round((W * (maxZ - minZ)) / (maxX - minX));

const FONT = "Consolas, 'Courier New', 'Segoe UI', Tahoma, monospace";
const PARCHMENT = '#D4BC9B';
const INK = '#3b2a14';
const EDGE = '#8a6f43';
const GLOW = '255, 210, 63';
const PLAYER = '#1f4e79';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const toPx = (x, z) => [
  clamp(((x - minX) / (maxX - minX)) * W, 0, W),
  clamp(((z - minZ) / (maxZ - minZ)) * H, 0, H),
];



export default function MissionMap({ getState }) {
  const canvasRef = useRef(null);
  const titleRef = useRef(null);
  const statusRef = useRef(null);
  const hintRef = useRef(null);
  const get = useRef(getState);
  get.current = getState;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let img = null;
    if (MAP_IMAGE) { img = new Image(); img.src = MAP_IMAGE; }

    const shown = { title: null, status: null, hint: null };
    const setText = (ref, name, text) => {
      if (shown[name] === text || !ref.current) return;
      shown[name] = text;
      ref.current.textContent = text;
      if (name === 'hint') ref.current.style.display = text ? 'block' : 'none';
    };

    let raf;
    const frame = (t) => {
      const { key, x, z, yaw } = get.current();
      const mission = key ? MISSION_LOCATIONS[key] : null;
      const steps = mission?.steps ?? [];
      const i = Math.min(stepOf[key] ?? 0, Math.max(steps.length - 1, 0));
      const loc = steps[i] ?? null;
      const hasLoc = !!loc && Number.isFinite(loc.x) && Number.isFinite(loc.z);
      const hasPlayer = Number.isFinite(x) && Number.isFinite(z);

      /* background */
      ctx.fillStyle = PARCHMENT;
      ctx.fillRect(0, 0, W, H);
      if (img && img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, W, H);

      /* grid, one line every 10 world units */
      ctx.strokeStyle = 'rgba(59, 42, 20, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = Math.ceil(minX / 10) * 10; gx <= maxX; gx += 10) {
        const [px] = toPx(gx, minZ);
        ctx.moveTo(px, 0); ctx.lineTo(px, H);
      }
      for (let gz = Math.ceil(minZ / 10) * 10; gz <= maxZ; gz += 10) {
        const [, py] = toPx(minX, gz);
        ctx.moveTo(0, py); ctx.lineTo(W, py);
      }
      ctx.stroke();

      let mx = 0, my = 0;
      if (hasLoc) [mx, my] = toPx(loc.x, loc.z);

      /* dashed line player -> step */
      if (hasLoc && hasPlayer) {
        const [px, py] = toPx(x, z);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(59, 42, 20, 0.55)';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(mx, my); ctx.stroke();
        ctx.setLineDash([]);
      }

      /* yellow halo on the current step */
      if (hasLoc) {
        const pulse = still ? 0.5 : (Math.sin(t / 450) + 1) / 2;
        const r = 10 + pulse * 9;
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, r);
        g.addColorStop(0, `rgba(${GLOW}, 0.9)`);
        g.addColorStop(1, `rgba(${GLOW}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgb(${GLOW})`;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(mx, my, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      /* player arrow: forward is (-sin yaw, -cos yaw) in x / z, canvas y points to +z */
      if (hasPlayer) {
        const [px, py] = toPx(x, z);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-(yaw || 0));
        ctx.fillStyle = PLAYER;
        ctx.strokeStyle = PARCHMENT;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -7); ctx.lineTo(5, 6); ctx.lineTo(0, 3); ctx.lineTo(-5, 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      /* text under the map (only touched when it changes) */
      setText(titleRef, 'title', mission ? mission.label + (steps.length > 1 ? ` ${i + 1}/${steps.length}` : '') : key ? key : 'No active mission');
      if (!mission) setText(statusRef, 'status', key ? 'Not on the map yet' : '');
      else if (!hasLoc) setText(statusRef, 'status', 'Location not set yet');
      else if (hasPlayer) setText(statusRef, 'status', `${Math.round(Math.hypot(loc.x - x, loc.z - z))} m away`);
      else setText(statusRef, 'status', '');
      setText(hintRef, 'hint', loc?.hint ?? '');

      raf = setTimeout(()=>frame(performance.now()),65);
    };
    raf = setTimeout(()=>frame(performance.now()),65);
    return () => clearTimeout(raf);
  }, []);

  return (
    <div
      style={{
        position: 'absolute', right: 18, bottom: 18, zIndex: 90,
        width: W, boxSizing: 'content-box',
        background: PARCHMENT, border: `3px solid ${EDGE}`, borderRadius: 10,
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
        overflow: 'hidden', pointerEvents: 'none',
        fontFamily: FONT, color: INK,
      }}
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: W, height: H }} />
      <div style={{ padding: '8px 10px 9px', borderTop: `2px solid ${EDGE}` }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          <div ref={titleRef} style={{ fontSize: 15, fontWeight: 700 }} />
          <div style={{ fontSize: 11, opacity: 0.75, whiteSpace: 'nowrap' }}>M to close</div>
        </div>
        <div ref={statusRef} style={{ fontSize: 12, marginTop: 2 }} />
        <div ref={hintRef} style={{ display: 'none', fontSize: 12, marginTop: 4, lineHeight: 1.4 }} />
      </div>
    </div>
  );
}
