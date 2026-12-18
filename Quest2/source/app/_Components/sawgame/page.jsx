'use client';
import { useEffect, useRef, useState } from 'react';

const GREEN = '#2ecc71';
const RED = '#e74c3c';
const ZONE_W = 0.22;        // green zone width (fraction of the bar)
const SPEED_START = 0.75;   // bar widths per second
const SPEED_MAX = 1.5;
const SPEED_GAIN = 0.06;    // speed added each time the cursor bounces
const ARM_DELAY = 400;      // ms before the first stop is accepted (avoids the E / click that opened it)
const RESULT_TIME = 1600;   // ms the result stays on screen before closing

const REWARD = {
  green: { img: '/assets/tools/smoothwood.jpg', name: 'Smooth Wood', title: 'Clean cut!', color: GREEN },
  red: { img: '/assets/tools/woodscraps.jpg', name: 'Scrap Wood', title: 'Rough cut...', color: RED },
};

const mono = "Consolas, 'Courier New', monospace";

export default function SawGame({ onFinish, onClose }) {
  const finish = useRef(onFinish);
  const close = useRef(onClose);
  finish.current = onFinish;
  close.current = onClose;

  const [result, setResult] = useState(null);
  const cursorRef = useRef(null);
  const g = useRef({
    pos: 0,
    dir: 1,
    speed: SPEED_START,
    zoneStart: 0.2 + Math.random() * (0.8 - ZONE_W - 0.2),
    startedAt: performance.now(),
    done: false,
  });

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();

    const s = g.current;
    let raf = 0;
    let last = performance.now();
    let closeTimer = 0;

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!s.done) {
        s.pos += s.dir * s.speed * dt;
        if (s.pos >= 1) { s.pos = 1; s.dir = -1; s.speed = Math.min(SPEED_MAX, s.speed + SPEED_GAIN); }
        if (s.pos <= 0) { s.pos = 0; s.dir = 1; s.speed = Math.min(SPEED_MAX, s.speed + SPEED_GAIN); }
        if (cursorRef.current) cursorRef.current.style.left = `${s.pos * 100}%`;
      }
      raf = setTimeout(()=>tick(performance.now()),16);
    };
    raf = setTimeout(()=>tick(performance.now()),16);

    const stop = () => {
      if (s.done || performance.now() - s.startedAt < ARM_DELAY) return;
      s.done = true;
      const hit = s.pos >= s.zoneStart && s.pos <= s.zoneStart + ZONE_W ? 'green' : 'red';
      setResult(hit);
      closeTimer = window.setTimeout(() => finish.current(hit), RESULT_TIME);
    };
    s.stop = stop;

    const key = (e) => {
      if (e.code === 'Escape') {
        // Esc cancels the minigame only (no reward, work is not counted, no pause menu)
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!s.done) close.current();
        return;
      }
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        stop();
      }
    };
    window.addEventListener('keydown', key, true);

    return () => {
      clearTimeout(raf);
      window.clearTimeout(closeTimer);
      window.removeEventListener('keydown', key, true);
    };
  }, []);

  const reward = result ? REWARD[result] : null;

  return (
    <div
      onClick={(e) => { e.stopPropagation(); g.current.stop?.(); }}
      style={{
        position: 'absolute', inset: 0, zIndex: 120,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
        cursor: 'pointer', userSelect: 'none',
      }}
    >
      <div style={{
        position: 'relative', width: 'min(680px, 86%)', padding: '28px 32px 30px',
        background: '#1b1511', border: '2px solid #8a6f43', borderRadius: 12,
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7)', fontFamily: mono, color: '#e8dcc4',
      }}>
        <button
          aria-label="Cancel"
          onClick={(e) => { e.stopPropagation(); if (!g.current.done) close.current(); }}
          style={{
            position: 'absolute', top: 10, right: 10, width: 36, height: 36,
            fontSize: 18, fontWeight: 700, lineHeight: 1, cursor: 'pointer',
            color: '#e8dcc4', background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.25)', borderRadius: 8,
          }}
        >
          ✕
        </button>

        <div style={{ fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.6 }}>
          Workshop · Saw
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, margin: '6px 0 22px' }}>
          Stop the blade on the green zone
        </div>

        {/* timing bar */}
        <div style={{
          position: 'relative', height: 46, borderRadius: 6, overflow: 'hidden',
          background: RED, border: '2px solid rgba(255,255,255,0.25)',
        }}>
          <div style={{
            position: 'absolute', top: 0, bottom: 0,
            left: `${g.current.zoneStart * 100}%`, width: `${ZONE_W * 100}%`,
            background: GREEN, boxShadow: `0 0 14px ${GREEN}`,
          }} />
          <div
            ref={cursorRef}
            style={{
              position: 'absolute', top: -2, bottom: -2, left: '0%', width: 6,
              marginLeft: -3, background: '#fff', borderRadius: 3,
              boxShadow: '0 0 10px rgba(255,255,255,0.9)',
            }}
          />
        </div>

        <div style={{ marginTop: 16, fontSize: 13, opacity: 0.6, textAlign: 'center' }}>
          {result ? '' : '[Space] / [E] / Click to cut · [Esc] to cancel'}
        </div>

        {reward && (
          <div style={{
            marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16,
          }}>
            <img
              src={reward.img}
              alt=""
              style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, border: `2px solid ${reward.color}` }}
            />
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: reward.color }}>{reward.title}</div>
              <div style={{ fontSize: 15, opacity: 0.85 }}>+3 {reward.name}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
