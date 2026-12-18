'use client';
import { useEffect, useState } from 'react';
import { makeAudio } from '@/app/_utils/settings';

const ORANGE = '#ff6a00';
const mono = "Consolas, 'Courier New', monospace";

const btn = {
  minWidth: 220,
  padding: '14px 28px',
  fontFamily: mono,
  fontSize: 15,
  fontWeight: 700,
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
  color: '#fff',
  background: 'rgba(255, 106, 0, 0.12)',
  border: `1px solid ${ORANGE}`,
  borderRadius: 8,
  cursor: 'pointer',
};

/*------------------------------------------------------------------
  WinScreen - shown when the player reaches the escape point.
  The game is frozen behind it (Play/page.jsx sets pauseRef while `won`).
------------------------------------------------------------------*/
export default function WinScreen() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    const music = makeAudio('/assets/menuaudio/finalmusic.mp3');
    music.play().catch(() => {});
    const t = window.setTimeout(() => setShow(true), 50);
    // swallow Esc so the pause menu does not open on top of the win screen
    const key = (e) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    window.addEventListener('keydown', key, true);
    return () => {
      window.clearTimeout(t);
      music.pause();
      window.removeEventListener('keydown', key, true);
    };
  }, []);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'absolute', inset: 0, zIndex: 300,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 18, textAlign: 'center', fontFamily: mono, color: '#fff',
        background: 'radial-gradient(ellipse at center, rgba(20,14,8,0.92) 0%, rgba(0,0,0,0.98) 100%)',
        opacity: show ? 1 : 0, transition: 'opacity 1.8s ease',
      }}
    >
      <div style={{ fontSize: 13, letterSpacing: '0.4em', textTransform: 'uppercase', color: ORANGE, opacity: 0.85 }}>
        Mission complete
      </div>
      <div style={{
        fontSize: 'clamp(40px, 8vw, 96px)', fontWeight: 800, letterSpacing: '0.12em',
        textShadow: `0 0 30px ${ORANGE}`,
      }}>
        YOU ESCAPED
      </div>
      <div style={{ fontSize: 16, opacity: 0.7, maxWidth: 520, lineHeight: 1.6 }}>
        You made it out of prison.
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 28, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button style={btn} onClick={() => { window.location.href = '/'; }}>Main menu</button>
        <button style={btn} onClick={() => { window.location.href = '/play.html'; }}>Play again</button>
      </div>
    </div>
  );
}
