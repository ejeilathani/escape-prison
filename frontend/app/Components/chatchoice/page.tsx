'use client';
import { useEffect, useRef } from 'react';

export default function NpcChoice({ prompt, options, onPick }: { prompt: string; options: string[]; onPick: (i: number) => void }) {
  const pick = useRef(onPick);
  pick.current = onPick;

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Digit1' || e.code === 'Numpad1') pick.current(0);
      else if (e.code === 'Digit2' || e.code === 'Numpad2') pick.current(1);
      else if (e.code === 'Digit3' || e.code === 'Numpad3') pick.current(2);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const colonIdx = prompt.indexOf(':');
  const speaker = colonIdx > 0 ? prompt.slice(0, colonIdx) : null;
  const text = colonIdx > 0 ? prompt.slice(colonIdx + 1) : prompt;

  return (
    <div style={{
      position: 'absolute', width: '94%', zIndex: 111,
      bottom: 20, left: '50%', transform: 'translateX(-50%)',
      background: 'rgba(0, 0, 0, 0.78)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      border: '1px solid rgba(255, 106, 0, 0.18)',
      borderRadius: 12,
      padding: '22px 30px',
      fontFamily: "Consolas, 'Courier New', monospace",
      fontSize: 19,
      lineHeight: 1.65,
      color: 'rgba(255, 255, 255, 0.9)',
      maxHeight: '35%',
      boxSizing: 'border-box',
    }}>
      <div style={{ marginBottom: 18 }}>
        {speaker && (
          <span style={{
            color: '#ff6a00', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.06em',
          }}>
            {speaker}:
          </span>
        )}
        <span>{text}</span>
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        {options.map((o, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); pick.current(i); }}
            style={{
              background: 'rgba(255, 106, 0, 0.08)',
              color: '#ff6a00',
              border: '2px solid rgba(255, 106, 0, 0.35)',
              fontFamily: "Consolas, 'Courier New', monospace",
              fontSize: 15, padding: '10px 22px',
              borderRadius: 8, cursor: 'pointer',
              transition: 'all 0.2s ease',
              letterSpacing: '0.05em',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.background = 'rgba(255, 106, 0, 0.2)';
              el.style.borderColor = '#ff6a00';
              el.style.boxShadow = '0 0 18px rgba(255,106,0,0.25)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.background = 'rgba(255, 106, 0, 0.08)';
              el.style.borderColor = 'rgba(255, 106, 0, 0.35)';
              el.style.boxShadow = 'none';
            }}
          >
            [{i + 1}] {o}
          </button>
        ))}
      </div>
    </div>
  );
}
