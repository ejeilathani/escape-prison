'use client';
import { useState } from "react";

export default function Menu({ pausevalue, onContinue, onSave, onLoad }: {
  pausevalue: boolean;
  onContinue?: () => void;
  onSave?: () => boolean | undefined;
  onLoad?: () => boolean | undefined;
}) {
  const menulist = ["continue", "save", "load", "leave"];
  const [msg, setMsg] = useState('');
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(''), 1600); };

  return (
    <>
      <div id="menu-container" style={{ display: pausevalue ? 'flex' : 'none' }}>
        {menulist.map((text, i) => (
          <button
            key={i}
            id={`menubtn-${i}`}
            onClick={(e) => {
              e.stopPropagation();
              if (text === 'continue') onContinue?.();
              if (text === 'save') flash(onSave?.() ? '✓ Game Saved' : '✗ Save Failed');
              if (text === 'load') flash(onLoad?.() ? '✓ Game Loaded' : '✗ No Save Found');
              if (text === 'leave') window.location.href = '/';
            }}
          >
            {text}
          </button>
        ))}
        {msg && (
          <div style={{
            color: msg.startsWith('✓') ? '#2ecc71' : '#e74c3c',
            fontFamily: "Consolas, 'Courier New', monospace",
            fontSize: 13, marginTop: 14, letterSpacing: '0.1em',
            animation: 'fadeIn 0.2s ease',
          }}>
            {msg}
          </div>
        )}
      </div>
    </>
  );
}
