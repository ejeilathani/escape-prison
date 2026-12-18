'use client';
import { useEffect, useState } from "react";
import { listSlots } from "@/app/_utils/saveStore";

const mono = { fontFamily: "Consolas, 'Courier New', monospace" };

const fmt = (t) => (t ? new Date(t).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : '');

export default function Menu({ pausevalue, onContinue, onSave, onLoad }) {
  const menulist = ["continue", "save", "load" , "leave"];
  const [msg, setMsg] = useState('');
  const [mode, setMode] = useState(null);   // null | 'save' | 'load'
  const [slots, setSlots] = useState([]);
  useEffect(() => { if (!pausevalue) { setMode(null); setMsg(''); } }, [pausevalue]);
  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 1600); };

  const open = async (m) => {
    setMsg('');
    setSlots(await listSlots());
    setMode(m);
  };

  const pick = async (id) => {
    const ok = await (mode === 'save' ? onSave?.(id) : onLoad?.(id));
    if (mode === 'save') flash(ok ? '✓ Game Saved' : '✗ Save Failed');
    else flash(ok ? '✓ Game Loaded' : '✗ No Save Found');
    setSlots(await listSlots());
  };

  const slotName = (s) => (s.id === 'auto' ? 'Autosave' : `Slot ${s.id}`);

  return (
    <>
      <div id="menu-container" style={{ display: pausevalue ? 'flex' : 'none' }}>
        {mode === null && menulist.map((text, i) => (
          <button
            key={i}
            id={`menubtn-${i}`}
            onClick={(e) => {
              e.stopPropagation();
              if (text === 'continue') onContinue?.();
              if (text === 'save') open('save');
              if (text === 'load') open('load');
              if (text === 'leave') window.location.href = '/';
            }}
          >
            {text}
          </button>
        ))}

        {mode !== null && (
          <>
            <div style={{ ...mono, fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)', marginBottom: 10 }}>
              {mode === 'save' ? 'Save game' : 'Load game'}
            </div>
            {slots
              // the autosave is written by the game, so it can only be loaded
              .filter((s) => !(mode === 'save' && s.id === 'auto'))
              .map((s) => (
                <button
                  key={s.id}
                  id={`menubtn-slot-${s.id}`}
                  disabled={mode === 'load' && s.empty}
                  style={{ width: 360, height: 54, opacity: mode === 'load' && s.empty ? 0.35 : 1, textAlign: 'left', paddingLeft: 14 }}
                  onClick={(e) => { e.stopPropagation(); pick(s.id); }}
                >
                  {slotName(s)}
                  <span style={{ display: 'block', fontSize: 11, fontWeight: 400, letterSpacing: '0.08em', textTransform: 'none', opacity: 0.75 }}>
                    {s.empty ? 'Empty' : `${s.label} · ${fmt(s.savedAt)}`}
                  </span>
                </button>
              ))}
            <button
              id="menubtn-back"
              style={{ marginTop: 10 }}
              onClick={(e) => { e.stopPropagation(); setMode(null); setMsg(''); }}
            >
              back
            </button>
          </>
        )}

        {msg && (
          <div style={{
            color: msg.startsWith('✓') ? '#2ecc71' : '#e74c3c',
            ...mono,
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
