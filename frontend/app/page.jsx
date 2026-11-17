'use client'
import { getCurrentWindow } from '@tauri-apps/api/window';

export default function Main() {
  const menulist = ["Play", "Continue", "Options", "Quit"];

  return (
    <div id="main-container">
      <h1 className="menu-title">PRISON<br/>BREAK</h1>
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
                window.location.href = '/Play/?continue=1';
              } else if (text === "Play") {
                window.location.href = '/Play/';
              }
              // Options — placeholder for future settings
            }}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
