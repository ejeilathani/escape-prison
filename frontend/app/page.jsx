'use client'
import { useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { latestSlot, listSlots } from '@/app/_utils/saveStore';

const fmt = (t) => (t ? new Date(t).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : '');

export default function Main() {
  const menulist = ["Play", "One Room", "Continue", "Load", "Options" , "Quit"];
  const [slots, setSlots] = useState(null); // null = main menu, array = load list

  if (slots) {
    return (
      <div id="main-container">
        <h1 className="menu-title" style={{ fontSize: 'clamp(36px, 5vw, 64px)', marginBottom: 32 }}>LOAD GAME</h1>
        <div className="menu-buttons">
          {slots.map((s) => (
            <button
              key={s.id}
              id={`btn-slot-${s.id}`}
              disabled={s.empty}
              style={{
                width: 380, height: 60, flexDirection: 'column', justifyContent: 'center',
                alignItems: 'flex-start', opacity: s.empty ? 0.35 : 1,
              }}
              onClick={() => { window.location.href = `/Play/?continue=1&slot=${s.id}`; }}
            >
              {s.id === 'auto' ? 'Autosave' : `Slot ${s.id}`}
              <span style={{ fontSize: 11, fontWeight: 400, letterSpacing: '0.08em', textTransform: 'none', opacity: 0.75 }}>
                {s.empty ? 'Empty' : `${s.label} · ${fmt(s.savedAt)}`}
              </span>
            </button>
          ))}
          <button id="btn-back" style={{ marginTop: 10 }} onClick={() => setSlots(null)}>Back</button>
        </div>
      </div>
    );
  }

  return (
    <div id="main-container">
      <h1 className="menu-title">PRISON<br/> BREAK</h1>
      <div className="menu-buttons">
        {menulist.map((text, index) => (
          <button
            key={index}
            id={`btn-${index}`}
            onClick={async () => {
              if (text === "Quit") {
                if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
                  await getCurrentWindow().close();
                }
              } else if (text === "Continue") {
                if (await latestSlot()) window.location.href = '/Play/?continue=1';
              } else if (text === "Load") {
                setSlots(await listSlots());
              } else if (text === "Play") {
                window.location.href = '/Play/';
              } else if (text === "One Room") {
                window.location.href = '/oneRoompage/';
              }
               else if (text === "Options") {
                window.location.href = '/Options/';
              }
            }}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
