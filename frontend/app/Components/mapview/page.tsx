'use client';
import { useEffect, useRef } from 'react';

export default function MapView({ onClose }: { onClose: () => void }) {
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    // Esc closes the map only (it does not open the pause menu)
    const key = (e: KeyboardEvent) => {
      if (e.code !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      close.current();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, []);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'absolute', inset: 0, zIndex: 120,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
      }}
    >
      <div style={{
        position: 'relative', width: '80%', height: '80%',
        background: '#D4BC9B',
        border: '3px solid #8a6f43', borderRadius: 12,
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)',
        overflow: 'hidden',
      }}>
        <button
          aria-label="Close map"
          onClick={(e) => { e.stopPropagation(); close.current(); }}
          style={{
            position: 'absolute', top: 12, right: 12, width: 44, height: 44,
            fontSize: 22, fontWeight: 700, lineHeight: 1, cursor: 'pointer',
            color: '#3b2a14', background: 'rgba(59, 42, 20, 0.1)',
            border: '2px solid #3b2a14', borderRadius: 8,
          }}
        >
          ✕
        </button>
        {/* map content goes here later */}
      </div>
    </div>
  );
}
