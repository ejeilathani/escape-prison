'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOneRoomLoop } from '@/app/_hooks/useOneRoomLoop/page';
import { formatTime, HINT_STYLE } from '@/app/_utils/oneRoom/logic';
import TouchControls, { tapKey, useTouchInput } from '@/app/_Components/touchControls/page';
import { graphicsMode, loadSettings, saveSettings } from '@/app/_utils/settings';

const FONT = 'var(--font-mono, monospace)';
const PRIMARY = 'var(--primary, #ff6a00)';

const overlay = {
  overflowY: 'auto',
  position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
  alignItems: 'center', justifyContent: 'center', textAlign: 'center',
  background: 'rgba(0,0,0,0.82)', color: '#fff', fontFamily: FONT, zIndex: 20, padding: 24,
};

const button = {
  marginTop: 18, padding: '14px 34px', fontFamily: FONT, fontWeight: 700, fontSize: 15,
  letterSpacing: '0.15em', textTransform: 'uppercase', color: '#fff', cursor: 'pointer',
  background: 'transparent', border: `2px solid ${PRIMARY}`,
};

function preferredGraphics() {
  const requested = new URLSearchParams(window.location.search).get('graphics');
  return requested === 'low' || requested === 'full' ? requested : graphicsMode();
}

function selectGraphics(mode) {
  saveSettings({ ...loadSettings(), graphics: mode });
  const url = new URL(window.location.href);
  url.searchParams.set('graphics', mode);
  window.location.replace(url.href);
}

const SPACE_NAMES = { Cell: 'Your cell', GuardStation: 'Guard station', Roof: 'The roof' };

export default function OneRoomPage() {
  const hostRef = useRef(null);
  const [touch, touchInput] = useTouchInput();
  const apiRef = useRef({});
  const [data, setData] = useState(null);
  const [graphics, setGraphics] = useState(null);
  const [error, setError] = useState(null);
  const [phase, setPhase] = useState('loading'); // loading | ready | playing | paused | ended
  const [loadProgress, setLoadProgress] = useState(0);
  const [missing, setMissing] = useState(0);
  const [time, setTime] = useState(null);
  const [step, setStep] = useState(null);
  const [space, setSpace] = useState(null);
  const [prompt, setPrompt] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [note, setNote] = useState(null);
  const [message, setMessage] = useState(null);
  const [hint, setHint] = useState(null);
  const [flash, setFlash] = useState(null);
  const [result, setResult] = useState(null);
  const messageTimer = useRef(0);
  const hintTimer = useRef(0);
  const flashTimer = useRef(0);

  useEffect(() => {
    setGraphics(preferredGraphics());
    fetch('/data/oneroom.json')
      .then((r) => { if (!r.ok) throw new Error(`oneroom.json: ${r.status}`); return r.json(); })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  /* everything the game loop reports back to the page */
  const showMessage = useCallback((text) => {
    setMessage(text);
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(null), 2600);
  }, []);

  apiRef.current = useMemo(() => ({
    actions: null,
    onPhase: (p, extra) => { setPhase(p); if (p === 'ended') setResult(extra); },
    onLoading: setLoadProgress,
    onError: setError,
    onMissing: setMissing,
    onTime: setTime,
    onStep: setStep,
    onSpace: setSpace,
    onPrompt: setPrompt,
    onInventory: setInventory,
    onNote: setNote,
    onMessage: showMessage,
    onHint: (h) => {
      setHint(h);
      clearTimeout(hintTimer.current);
      hintTimer.current = setTimeout(() => setHint(null), 14000);
    },
    onWrongKey: (cfg) => {
      setFlash({ alpha: cfg.flashAlpha, ms: cfg.flashSeconds * 1000 });
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), cfg.flashSeconds * 1000);
    },
  }), [showMessage]);

  useOneRoomLoop({ hostRef, data: graphics ? data : null, apiRef, lowMemory: graphics === 'low', touchInput });

  useEffect(() => () => {
    clearTimeout(messageTimer.current);
    clearTimeout(hintTimer.current);
    clearTimeout(flashTimer.current);
  }, []);

  const start = () => apiRef.current.actions?.start();
  const low = time !== null && time <= 300;

  return (
    <div className={touch ? 'touch-game one-room-touch' : undefined} style={{ position: 'fixed', inset: 0, background: '#000', overflow: 'hidden' }}>
      <style>{`
        .one-room-touch .touch-actions .touch-button {
          min-height: 52px;
          min-width: clamp(64px, 19vw, 80px);
          font-size: 15px;
        }
        .one-room-touch .touch-actions .touch-button:first-child {
          grid-column: 1 / -1;
          border-color: #ff8a39;
          font-size: 17px;
        }
      `}</style>
      <div ref={hostRef} style={{ position: 'absolute', inset: 0 }} />

      {phase === 'playing' && (
        <>
          {/* crosshair */}
          <div style={{
            position: 'absolute', left: '50%', top: '50%', width: 6, height: 6, marginLeft: -3, marginTop: -3,
            borderRadius: '50%', background: prompt ? PRIMARY : 'rgba(255,255,255,0.7)', pointerEvents: 'none', zIndex: 10,
          }} />

          {/* timer + place */}
          <div style={{ position: 'absolute', top: 16, right: 20, textAlign: 'right', fontFamily: FONT, color: '#fff', pointerEvents: 'none', zIndex: 10 }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: low ? '#ff5a4a' : '#fff', textShadow: '0 2px 8px #000' }}>
              {time === null ? '--:--' : formatTime(time)}
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              {SPACE_NAMES[space] ?? space ?? ''}
            </div>
          </div>

          {/* current step */}
          {step && (
            <div style={{ position: 'absolute', top: 16, left: 20, maxWidth: 360, fontFamily: FONT, color: '#fff', pointerEvents: 'none', zIndex: 10, textShadow: '0 2px 8px #000' }}>
              <div style={{ fontSize: 11, letterSpacing: '0.15em', color: PRIMARY, textTransform: 'uppercase' }}>
                Goal {Math.min(step.done + 1, step.total)}/{step.total}
              </div>
              <div style={{ fontSize: 14, marginTop: 4 }}>{step.current ?? 'Get out.'}</div>
            </div>
          )}

          {/* inventory */}
          {inventory.length > 0 && (
            <div style={{ position: 'absolute', left: 20, bottom: 20, fontFamily: FONT, color: '#fff', pointerEvents: 'none', zIndex: 10 }}>
              <div style={{ fontSize: 11, letterSpacing: '0.15em', color: PRIMARY, textTransform: 'uppercase', marginBottom: 6 }}>Keys</div>
              {inventory.map((k) => (
                <div key={k.id} style={{ fontSize: 14, padding: '4px 10px', marginBottom: 4, background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.25)', textTransform: 'capitalize' }}>
                  {k.label}
                </div>
              ))}
            </div>
          )}

          {/* what the crosshair is on */}
          {prompt && !note && (
            <div style={{
              position: 'absolute', left: '50%', top: '56%', transform: 'translateX(-50%)', fontFamily: FONT, color: '#fff',
              fontSize: 15, padding: '6px 14px', background: 'rgba(0,0,0,0.65)', border: `1px solid ${PRIMARY}`, pointerEvents: 'none', zIndex: 10,
            }}>
              {!touch && <><b style={{ color: PRIMARY }}>E</b> &nbsp;</>}{prompt}
            </div>
          )}

          {message && (
            <div style={{
              position: 'absolute', left: '50%', bottom: 90, transform: 'translateX(-50%)', fontFamily: FONT, color: '#fff',
              fontSize: 15, padding: '8px 18px', background: 'rgba(0,0,0,0.75)', pointerEvents: 'none', zIndex: 10, textTransform: 'capitalize',
            }}>
              {message}
            </div>
          )}

          {hint && (
            <div style={{
              position: 'absolute', left: '50%', bottom: 150, transform: 'translateX(-50%)', width: 'min(520px, 86vw)', fontFamily: FONT,
              color: '#fff', padding: '12px 16px', background: 'rgba(8,10,16,0.9)', borderLeft: `4px solid ${HINT_STYLE[hint.strength]?.color ?? '#59b3ff'}`,
              pointerEvents: 'none', zIndex: 12,
            }}>
              <div style={{ fontSize: 11, letterSpacing: '0.18em', color: HINT_STYLE[hint.strength]?.color }}>{HINT_STYLE[hint.strength]?.title ?? 'HINT'}</div>
              <div style={{ fontSize: 14, marginTop: 4, lineHeight: 1.45 }}>{hint.text}</div>
            </div>
          )}

          {!touch && <div style={{ position: 'absolute', right: 20, bottom: 16, fontFamily: FONT, fontSize: 11, color: 'rgba(255,255,255,0.45)', pointerEvents: 'none', zIndex: 10 }}>
            WASD move · mouse look · E use · C crouch · H hint
          </div>}
          {touch && !note && (
            <TouchControls input={touchInput} onPause={() => apiRef.current.actions?.pause()}
              buttons={[{ label: 'Use', action: () => apiRef.current.actions?.use() }, { label: 'Crouch', code: 'KeyC' }, { label: 'Hint', code: 'KeyH' }]} />
          )}
        </>
      )}

      {/* wrong key flash */}
      {flash && (
        <div style={{ position: 'absolute', inset: 0, background: `rgba(255,40,30,${flash.alpha})`, pointerEvents: 'none', zIndex: 15 }} />
      )}

      {/* a note being read */}
      {note && (
        <div style={{ ...overlay, background: 'rgba(0,0,0,0.6)', zIndex: 18 }}>
          <div style={{
            width: 'min(560px, 90vw)', padding: '28px 32px', background: '#e8e0cc', color: '#1a1a1f', textAlign: 'left',
            boxShadow: '0 20px 60px rgba(0,0,0,0.7)', fontFamily: 'Georgia, serif',
          }}>
            <div style={{ fontSize: 13, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.6 }}>{note.title}</div>
            <div style={{ fontSize: 19, lineHeight: 1.6, marginTop: 14, whiteSpace: 'pre-wrap' }}>{note.text}</div>
            <div style={{ fontSize: 12, marginTop: 20, opacity: 0.55, fontFamily: FONT }}>{touch ? <button type="button" className="touch-button" onClick={() => tapKey('Space')}>Close note</button> : 'E / Space to put it down'}</div>
          </div>
        </div>
      )}

      {/* loading / click to start */}
      {(phase === 'loading' || phase === 'ready') && (
        <div style={overlay}>
          <h1 style={{ fontFamily: 'var(--font-display, serif)', color: PRIMARY, letterSpacing: '0.12em', fontSize: 'clamp(36px, 6vw, 72px)', margin: 0 }}>
            ONE ROOM
          </h1>
          <p style={{ maxWidth: 480, opacity: 0.8, lineHeight: 1.6, marginTop: 14 }}>
            One hour. One cell. Find what the last prisoner left behind and get out.
          </p>
          {graphics && (
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13, marginTop: 14 }}>
              Graphics
              <select value={graphics} onChange={(event) => selectGraphics(event.target.value)}
                style={{ background: '#181818', color: '#fff', border: '1px solid #666', padding: '6px 8px' }}>
                <option value="low">Low memory (4 GB PCs)</option>
                <option value="full">Full graphics</option>
              </select>
            </label>
          )}
          {error && <p style={{ color: '#ff6a5a' }}>{error}</p>}
          {phase === 'loading' && error && <button style={button} onClick={() => { window.location.href = '/'; }}>Main menu</button>}
          {!error && phase === 'loading' && (
            <p style={{ opacity: 0.7 }}>Loading {Math.round(loadProgress * 100)}%</p>
          )}
          {phase === 'ready' && (
            <>
              {missing > 0 && (
                <p style={{ color: '#ffbf4d', maxWidth: 460, fontSize: 13 }}>
                  {missing} model files are missing from /assets/oneroom. One Room is using simple preview geometry for those objects.
                </p>
              )}
              <button style={button} onClick={start}>{touch ? 'Tap to play' : 'Click to play'}</button>
              <p style={{ marginTop: 22, fontSize: 12, opacity: 0.5 }}>{touch ? 'Move with the stick. Swipe on the right to look.' : 'WASD move · mouse look · E use · C crouch · H hint'}</p>
            </>
          )}
        </div>
      )}

      {/* paused */}
      {phase === 'paused' && (
        <div style={overlay}>
          <h2 style={{ color: PRIMARY, letterSpacing: '0.12em', margin: 0 }}>PAUSED</h2>
          {error && <p style={{ color: '#ff6a5a' }}>{error}</p>}
          <button style={button} onClick={start}>Resume</button>
          <button style={{ ...button, border: '2px solid rgba(255,255,255,0.3)' }} onClick={() => { window.location.href = '/'; }}>Main menu</button>
        </div>
      )}

      {/* the end */}
      {phase === 'ended' && result && (
        <div style={overlay}>
          <h1 style={{ color: result.result === 'won' ? '#6be28a' : '#ff5a4a', letterSpacing: '0.12em', margin: 0, fontSize: 'clamp(32px, 5vw, 60px)' }}>
            {result.result === 'won' ? 'YOU ESCAPED' : "TIME'S UP"}
          </h1>
          <p style={{ marginTop: 16, opacity: 0.85, lineHeight: 1.8 }}>
            Time: {formatTime(result.elapsed)}<br />
            Goals: {result.steps}/{result.stepsTotal}<br />
            Clues found: {result.clues}/{result.cluesTotal}
          </p>
          <button style={button} onClick={() => window.location.reload()}>Play again</button>
          <button style={{ ...button, border: '2px solid rgba(255,255,255,0.3)' }} onClick={() => { window.location.href = '/'; }}>Main menu</button>
        </div>
      )}
    </div>
  );
}
