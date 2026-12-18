'use client';
import { useEffect, useReducer, useRef } from 'react';

const DIRS = [
  { code: 'ArrowUp', sym: '↑' },
  { code: 'ArrowDown', sym: '↓' },
  { code: 'ArrowLeft', sym: '←' },
  { code: 'ArrowRight', sym: '→' },
];
const HP = 100;
const HIT = 10;
const HIT_BONUS = 6;
const MISS = 12;
const LIMIT_START = 1500;
const LIMIT_MIN = 800;
const LIMIT_STEP = 40;
const GAP = 350;
const ENERGY = 100;
const ENERGY_SECONDS = 30;
const ORANGE = '#ff6a00';
const RED = '#e74c3c';
const GREEN = '#2ecc71';

const Bar = ({ label, value, align, color }) => (
  <div style={{ width: '40%' }}>
    <div style={{
      textAlign: align, marginBottom: 6,
      fontSize: 13, letterSpacing: '0.15em', textTransform: 'uppercase' ,
      color: 'rgba(255,255,255,0.6)',
      fontFamily: "Consolas, 'Courier New', monospace",
    }}>{label}</div>
    <div style={{
      height: 14, background: 'rgba(255,255,255,0.06)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 3, overflow: 'hidden',
      display: 'flex', justifyContent: align === 'left' ? 'flex-start' : 'flex-end',
    }}>
      <div style={{
        width: `${(value / HP) * 100}%`,
        background: value > 30
          ? `linear-gradient(90deg, ${color}, ${color}cc)`
          : `linear-gradient(90deg, ${RED}, ${RED}cc)`,
        borderRadius: 2,
        transition: 'width 0.15s ease-out',
        boxShadow: `0 0 8px ${value > 30 ? color : RED}44`,
      }} />
    </div>
    <div style={{
      textAlign: align, marginTop: 3, fontSize: 11,
      fontFamily: "Consolas, 'Courier New', monospace",
      color: value > 30 ? 'rgba(255,255,255,0.35)' : RED,
      fontWeight: 700,
    }}>{value}/{HP}</div>
  </div>
);

export default function Fight({ enemy, onEnd, touch = false }) {
  const press = useRef(null);
  const size = touch ? 'min(21dvh, 92px)' : 125;
  const [, force] = useReducer((x) => x + 1, 0);
  const end = useRef(onEnd);
  end.current = onEnd;
  const g = useRef({
    phase: 'intro', at: performance.now(), t0: performance.now(),
    dir: 0, limit: LIMIT_START, combo: 0, hp: HP, ehp: HP, msg: '', won: false,
  });

  useEffect(() => {
    const s = g.current;

    const next = (now) => {
      let d = Math.floor(Math.random() * DIRS.length);
      if (d === s.dir) d = (d + 1 + Math.floor(Math.random() * (DIRS.length - 1))) % DIRS.length;
      s.dir = d; s.phase = 'prompt'; s.at = now; s.msg = '';
    };

    const resolve = (hit, now) => {
      if (hit) {
        const left = 1 - (now - s.at) / s.limit;
        s.ehp = Math.max(0, s.ehp - HIT - Math.round(left * HIT_BONUS));
        s.combo += 1;
        s.limit = Math.max(LIMIT_MIN, s.limit - LIMIT_STEP);
        s.msg = 'HIT!';
      } else {
        s.hp = Math.max(0, s.hp - MISS);
        s.combo = 0;
        s.msg = 'MISS!';
      }
      s.at = now;
      if (s.ehp <= 0 || s.hp <= 0) { s.phase = 'over'; s.won = s.ehp <= 0; }
      else s.phase = 'gap';
    };

    press.current = (code) => {
      if (s.phase !== 'prompt') return;
      const now = performance.now();
      resolve(now - s.at <= s.limit && code === DIRS[s.dir].code, now);
    };

    const key = (e) => {
      const arrow = e.code.startsWith('Arrow');
      if (arrow) e.preventDefault();
      if (e.repeat) return;
      const now = performance.now();
      if (s.phase === 'prompt' && arrow) press.current(e.code);
      else if (s.phase === 'over' && now - s.at > 700) end.current(s.won);
    };

    const tick = () => {
      const now = performance.now();
      if (s.phase === 'intro' && now - s.at > 1000) next(now);
      else if (s.phase === 'prompt' && now - s.at > s.limit) resolve(false, now);
      else if (s.phase === 'gap' && now - s.at > GAP) next(now);
      force();
    };

    window.addEventListener('keydown', key);
    const id = setInterval(tick, 30);
    return () => { press.current = null; window.removeEventListener('keydown', key); clearInterval(id); };
  }, []);

  const s = g.current;
  const left = s.phase === 'prompt' ? Math.max(0, 1 - (performance.now() - s.at) / s.limit) : 0;
  const miss = s.msg === 'MISS!';
  const energy = s.phase === 'over' ? 0 : Math.max(0, ENERGY - ((performance.now() - s.t0) / 1000) * (ENERGY / ENERGY_SECONDS));

  return (
    <div
      onClick={() => { if (s.phase === 'over' && performance.now() - s.at > 700) end.current(s.won); }}
      style={{
        position: 'absolute', inset: 0, zIndex: 120,
        background: 'rgba(0, 0, 0, 0.92)',
        backdropFilter: 'blur(10px)',
        color: ORANGE,
        fontFamily: "Consolas, 'Courier New', monospace",
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: touch ? "2dvh" : 28, padding: touch ? 8 : 40, boxSizing: 'border-box',
        userSelect: 'none',
      }}
    >
      {/* Screen flash on miss */}
      {miss && s.phase !== 'prompt' && (
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          boxShadow: `inset 0 0 100px ${RED}`,
          animation: 'fightFlash 0.3s ease-out forwards',
        }} />
      )}

      {/* Health bars */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Bar label="GUSTAVE" value={s.hp} align="left" color={ORANGE} />
        <div style={{
          fontSize: 18, fontWeight: 700, color: 'rgba(255,255,255,0.2)',
          alignSelf: 'center', letterSpacing: '0.1em',
        }}>VS</div>
        <Bar label={enemy} value={s.ehp} align="right" color={RED} />
      </div>

      {/* Action area */}
      <div style={{ height: touch ? "min(33dvh, 158px)" : 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: touch ? 6 : 16 }}>
        {s.phase === 'intro' && (
          <div style={{
            fontSize: touch ? "min(10vw, 40px)" : 72, fontWeight: 700, letterSpacing: '0.3em', paddingLeft: '0.3em',
            textShadow: `0 0 40px ${ORANGE}55`,
            animation: 'fightPulse 0.5s ease-in-out infinite alternate',
          }}>FIGHT!</div>
        )}
        {s.phase === 'prompt' && (
          <>
            <div style={{
              width: size, height: size,
              border: `3px solid ${left > 0.35 ? ORANGE : RED}`,
              borderRadius: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: touch ? "min(15dvh, 65px)" : 75, fontWeight: 700,
              boxShadow: `0 0 25px ${left > 0.35 ? ORANGE : RED}33, inset 0 0 25px rgba(0,0,0,0.3)`,
              background: 'rgba(255,255,255,0.02)',
              transition: 'border-color 0.1s, box-shadow 0.1s',
            }}>
              {DIRS[s.dir].sym}
            </div>
            <div style={{
              width: 190, height: 5, background: 'rgba(255,255,255,0.06)',
              borderRadius: 3, overflow: 'hidden',
            }}>
              <div style={{
                width: `${left * 100}%`, height: '100%',
                background: left > 0.35
                  ? `linear-gradient(90deg, ${ORANGE}, ${ORANGE}bb)`
                  : `linear-gradient(90deg, ${RED}, ${RED}bb)`,
                borderRadius: 3, transition: 'background 0.1s',
                boxShadow: `0 0 6px ${left > 0.35 ? ORANGE : RED}55`,
              }} />
            </div>
          </>
        )}
        {s.phase === 'gap' && (
          <div style={{
            fontSize: 50, fontWeight: 700,
            color: miss ? RED : GREEN,
            textShadow: `0 0 20px ${miss ? RED : GREEN}55`,
            animation: 'fightHitPop 0.2s ease-out',
          }}>{s.msg}</div>
        )}
        {s.phase === 'over' && (
          <>
            <div style={{
              fontSize: touch ? "min(8vw, 36px)" : 62, fontWeight: 700, letterSpacing: '0.15em',
              color: s.won ? GREEN : RED,
              textShadow: `0 0 40px ${s.won ? GREEN : RED}44`,
            }}>
              {s.won ? 'YOU WON' : 'YOU LOST'}
            </div>
            <div style={{
              fontSize: 13, color: 'rgba(255,255,255,0.3)',
              letterSpacing: '0.1em', marginTop: 10,
            }}>{touch ? 'Tap to continue' : 'press any key to continue'}</div>
          </>
        )}
      </div>

      {/* Combo */}
      <div style={{
        fontSize: touch ? 15 : 20, height: touch ? 18 : 28, fontWeight: 700,
        textShadow: s.combo > 3 ? `0 0 14px ${ORANGE}55` : 'none',
      }}>
        {s.combo > 1 ? `COMBO x${s.combo}` : ''}
      </div>

      {touch ? s.phase !== 'over' && (
        <div dir="ltr" style={{ display: 'flex', gap: '2vw', pointerEvents: 'auto' }}>
          {[2, 0, 1, 3].map(i => (
            <button key={i} type="button" aria-label={DIRS[i].code}
              onPointerDown={e => {
                e.preventDefault();
                e.stopPropagation();
                if (e.isPrimary) press.current?.(DIRS[i].code);
              }}
              onClick={e => {
                e.stopPropagation();
                if (e.detail === 0) press.current?.(DIRS[i].code);
              }}
              style={{
                width: 'min(20vw, 84px)', height: 'clamp(48px, 18dvh, 72px)',
                touchAction: 'none', fontSize: 32, lineHeight: 1, color: '#fff',
                background: '#331d10', border: '2px solid #ff6a00', borderRadius: 12,
              }}
            >{DIRS[i].sym}</button>
          ))}
        </div>
      ) : (
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.08em' }}>
          press the arrow key shown before the bar runs out
        </div>
      )}

      <style>{`
        @keyframes fightPulse   { 0% { transform: scale(1); } 100% { transform: scale(1.04); } }
        @keyframes fightHitPop  { 0% { transform: scale(1.25); opacity: 0.7; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes fightFlash   { 0% { opacity: 0.5; } 100% { opacity: 0; } }
      `}</style>
    </div>
  );
}
