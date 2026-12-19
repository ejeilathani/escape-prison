'use client';
import { useEffect, useRef } from 'react';

export default function NpcChoice({ prompt, options, onPick }) {
  const pick = useRef(onPick);
  const selected = useRef(false);
  pick.current = (index) => {
    if (selected.current || index >= options.length) return;
    selected.current = true;
    onPick(index);
  };

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    const key = (e) => {
      if (e.repeat) return;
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
    <div
      style={{
        position: 'absolute', inset: 0, zIndex: 111,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        padding: 'max(8px, env(safe-area-inset-top)) max(3%, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(3%, env(safe-area-inset-left))',
        boxSizing: 'border-box', touchAction: 'pan-y', userSelect: 'none',
      }}
    >
      <div style={{
        width: '100%', display: 'flex', flexDirection: 'column', minWidth: 0,
        boxSizing: 'border-box', overflowWrap: 'anywhere',
        background: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: '1px solid rgba(255, 106, 0, 0.18)',
        borderRadius: 12,
        padding: 'clamp(8px, 2.5dvh, 22px) clamp(12px, 3vw, 30px)',
        fontFamily: "Consolas, 'Courier New', monospace",
        fontSize: 'clamp(15px, 4.4dvh, 19px)',
        lineHeight: 1.4,
        color: 'rgba(255, 255, 255, 0.9)',
        maxHeight: '100%', gap: 10,
      }}>
        <div style={{ minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', flex: '0 1 auto' }}>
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
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flexShrink: 0,
          maxHeight: 'min(48dvh, 320px)', overflowY: 'auto', overscrollBehavior: 'contain' }}>
          {options.map((o, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); pick.current(i); }}
              style={{
                background: 'rgba(255, 106, 0, 0.08)',
                color: '#ff6a00',
                border: '2px solid rgba(255, 106, 0, 0.35)',
                fontFamily: "Consolas, 'Courier New', monospace",
                fontSize: 15, padding: '8px 12px', minHeight: 46, minWidth: 0,
                flex: '1 1 230px', overflowWrap: 'anywhere', touchAction: 'manipulation',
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
    </div>
  );
}
