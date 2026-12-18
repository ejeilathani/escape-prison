'use client';
import { useEffect, useState } from 'react';
import Aim from '@/app/_Components/aim/page.jsx';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, makeAudio } from '@/app/_utils/settings';

const AIM_COLORS = ['#ffffff', '#2ecc71', '#e74c3c', '#00e5ff', '#ffe600', '#ff6a00'];
const CHAT_MODES = [
  { value: 'fast', label: 'Fast skip' },
  { value: 'normal', label: 'No skip (one by one)' },
];

const mono = { fontFamily: 'var(--font-mono)' };

const chip = (active) => ({
  ...mono,
  cursor: 'pointer',
  padding: '10px 16px',
  fontSize: 13,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: active ? '#fff' : 'rgba(255,255,255,0.5)',
  background: active ? 'rgba(255,106,0,0.25)' : 'transparent',
  border: `1px solid ${active ? 'var(--primary)' : 'rgba(255,255,255,0.15)'}`,
  borderRadius: 0,
});

const Row = ({ label, value, children }) => (
  <div style={{ marginBottom: 26 }}>
    <div style={{
      ...mono, display: 'flex', justifyContent: 'space-between',
      fontSize: 13, letterSpacing: '0.15em', textTransform: 'uppercase',
      color: 'rgba(255,255,255,0.6)', marginBottom: 10,
    }}>
      <span>{label}</span>
      <span style={{ color: 'var(--primary)' }}>{value}</span>
    </div>
    {children}
  </div>
);

export default function Options() {
  const [s, setS] = useState(DEFAULT_SETTINGS);

  useEffect(() => { setS(loadSettings()); }, []);

  useEffect(() => {
    const back = (e) => { if (e.code === 'Escape') window.location.href = '/'; };
    window.addEventListener('keydown', back);
    return () => window.removeEventListener('keydown', back);
  }, []);

  const set = (patch) => {
    const next = { ...s, ...patch };
    setS(next);
    saveSettings(next);
  };

  const beep = () => makeAudio('/assets/menuaudio/launch_upmenu1.wav').play().catch(() => {});

  return (
    <div id="main-container">
      <h1 className="menu-title" style={{ fontSize: 'clamp(36px, 5vw, 64px)', marginBottom: 32 }}>OPTIONS</h1>

      <div style={{ width: 'min(520px, 84vw)' }}>
        <Row label="Mouse sensitivity" value={`${Number(s.sens).toFixed(2)}x`}>
          <input
            type="range" min="0.2" max="3" step="0.05" value={s.sens}
            onChange={(e) => set({ sens: Number(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--primary)' }}
          />
        </Row>

        <Row label="Volume" value={`${Math.round(s.volume * 100)}%`}>
          <input
            type="range" min="0" max="1" step="0.05" value={s.volume}
            onChange={(e) => set({ volume: Number(e.target.value) })}
            onPointerUp={beep}
            style={{ width: '100%', accentColor: 'var(--primary)' }}
          />
        </Row>

        <Row label="Chat" value="">
          <div style={{ display: 'flex', gap: 8 }}>
            {CHAT_MODES.map((m) => (
              <button key={m.value} style={chip(s.chatSkip === m.value)} onClick={() => set({ chatSkip: m.value })}>
                {m.label}
              </button>
            ))}
          </div>
        </Row>

        <Row label="Graphics" value="">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              ['auto', 'Auto'],
              ['low', 'Low memory (4 GB PCs)'],
              ['full', 'Full graphics'],
            ].map(([value, label]) => (
              <button key={value} aria-pressed={s.graphics === value}
                style={chip(s.graphics === value)} onClick={() => set({ graphics: value })}>
                {label}
              </button>
            ))}
          </div>
        </Row>

        <Row label="Aim color" value={String(s.aim).toUpperCase()}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {AIM_COLORS.map((c) => (
              <button
                key={c}
                aria-label={c}
                onClick={() => set({ aim: c })}
                style={{
                  width: 28, height: 28, background: c, cursor: 'pointer', borderRadius: 0,
                  border: String(s.aim).toLowerCase() === c ? '2px solid #fff' : '1px solid rgba(255,255,255,0.25)',
                }}
              />
            ))}
            <input
              type="color" value={s.aim}
              onChange={(e) => set({ aim: e.target.value })}
              style={{ width: 36, height: 30, padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}
            />
            <div style={{
              position: 'relative', width: 70, height: 70, marginLeft: 'auto',
              background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.15)',
            }}>
              <Aim color={s.aim} />
            </div>
          </div>
        </Row>

        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button style={chip(false)} onClick={() => { window.location.href = '/'; }}>Back</button>
          <button style={chip(false)} onClick={() => set(DEFAULT_SETTINGS)}>Reset</button>
        </div>
      </div>
    </div>
  );
}
