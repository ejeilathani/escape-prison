'use client';
import { useEffect, useRef, useState } from 'react';
import { makeAudio } from '@/app/_utils/settings';

/*
  MissionHUD
  ----------
  1. Top-center HUD card showing the active mission label and its instruction
     text (`mission.text`, intentionally empty until filled in - the body of the
     card only appears once a text is written).
  2. Full-screen "YOU LOST" overlay when the player touches `lightEffect`.
*/
const FONT = "Consolas, 'Courier New', 'Segoe UI', Tahoma, monospace";
const ACCENT = '#ff6a00';
const ACCENT_SOFT = '#ffb347';

export default function MissionHUD({
  mission = null,
  hidden = false,
  lightLost = false,
  onDismissLost,
}) {
  const [popIn, setPopIn] = useState(false);
  const prevId = useRef(null);
  const dismissRef = useRef(onDismissLost);
  dismissRef.current = onDismissLost;

  useEffect(() => {
    if (!mission) {
      prevId.current = null;
      return;
    }
    if (mission.id !== prevId.current) {
      prevId.current = mission.id;
      setPopIn(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setPopIn(true)));
    }
  }, [mission]);

  useEffect(() => {
    if (!lightLost) return;
    const a = makeAudio('/assets/speechaudio/alertsoundeffect_trimmed.mp3');
    a.play().catch(() => {});
    return () => a.pause();
  }, [lightLost]);

  useEffect(() => {
    if (!lightLost) return;
    const shownAt = performance.now();
    const dismiss = () => {
      if (performance.now() - shownAt < 350) return;
      dismissRef.current?.();
    };
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', dismiss);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', dismiss);
    };
  }, [lightLost]);
  const hasText = !!mission?.text?.trim();

  return (
    <>
      {/* Full-screen lose overlay when touched by lightEffect */}
      {lightLost && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 150,
            background:
              'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.12) 0px, rgba(0, 0, 0, 0.12) 1px, transparent 1px, transparent 3px),' +
              'radial-gradient(ellipse at center, rgba(25, 5, 5, 0.86) 0%, rgba(120, 12, 12, 0.78) 100%)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            fontFamily: FONT,
            userSelect: 'none',
            animation: 'mhLoseIn 0.25s ease-out',
          }}
        >
          <div
            style={{
              fontSize: 'clamp(42px, 6vw, 68px)',
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#e74c3c',
              textShadow: '0 0 40px rgba(231, 76, 60, 0.55)',
              animation: 'mhLoseShake 0.45s ease-out',
            }}
          >
            YOU LOST
          </div>
          <div
            style={{
              fontSize: 15,
              letterSpacing: '0.08em',
              color: 'rgba(255, 255, 255, 0.82)',
            }}
          >
            Caught by the spotlight — returning to mission start
          </div>
          {mission && (
            <div
              style={{
                marginTop: 2,
                padding: '5px 14px',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: ACCENT,
                border: '1px solid rgba(255, 106, 0, 0.35)',
                borderRadius: 999,
                background: 'rgba(0, 0, 0, 0.35)',
              }}
            >
              ↺ {mission.label}
            </div>
          )}
          <div
            style={{
              marginTop: 8,
              fontSize: 12,
              letterSpacing: '0.1em',
              color: 'rgba(255, 255, 255, 0.35)',
            }}
          >
            Aim and pull the right trigger to continue
          </div>
        </div>
      )}

      {/* Top-center mission objective card */}
      {!hidden && mission && (
        <div
          style={{
            position: 'fixed',
            top: 20,
            left: '50%',
            transform: `translate(-50%, ${popIn ? '0px' : '-8px'})`,
            zIndex: 12,
            pointerEvents: 'none',
            opacity: popIn ? 1 : 0,
            transition: 'opacity 0.4s ease, transform 0.4s ease',
          }}
        >
          <div
            key={mission.id}
            style={{
              position: 'relative',
              overflow: 'hidden',
              background: 'linear-gradient(135deg, rgba(10, 12, 20, 0.84) 0%, rgba(22, 15, 12, 0.74) 100%)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              border: '1px solid rgba(255, 106, 0, 0.28)',
              borderRadius: 12,
              padding: hasText ? '10px 22px 12px 20px' : '8px 22px 8px 20px',
              minWidth: 260,
              maxWidth: 'min(540px, 86vw)',
              boxShadow: '0 8px 28px rgba(0, 0, 0, 0.55), 0 0 22px rgba(255, 106, 0, 0.08)',
              fontFamily: FONT,
              animation: 'mhCardGlow 1.6s ease-out',
            }}
          >
            {/* left accent bar */}
            <span
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 3,
                background: `linear-gradient(180deg, ${ACCENT_SOFT}, ${ACCENT})`,
                boxShadow: `0 0 12px ${ACCENT}`,
              }}
            />
            {/* light sweep when the mission changes */}
            <span
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                width: '40%',
                background: 'linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.10), transparent)',
                animation: 'mhSweep 1.1s ease-out 0.15s 1 both',
              }}
            />

            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: hasText ? 7 : 0,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  transform: 'rotate(45deg)',
                  background: ACCENT,
                  boxShadow: `0 0 8px ${ACCENT}`,
                  flexShrink: 0,
                  animation: 'mhPulse 2s ease-in-out infinite',
                }}
              />
              <span
                style={{
                  fontSize: 10,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'rgba(255, 255, 255, 0.42)',
                }}
              >
                MISSION
              </span>
              <span
                style={{
                  flex: 1,
                  height: 1,
                  background: 'linear-gradient(90deg, rgba(255, 106, 0, 0.45), rgba(255, 106, 0, 0.05))',
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: ACCENT,
                  textShadow: '0 0 12px rgba(255, 106, 0, 0.35)',
                }}
              >
                {mission.label}
              </span>
            </div>

            {hasText && (
              <div
                dir="auto"
                style={{
                  position: 'relative',
                  fontSize: 13,
                  color: 'rgba(255, 255, 255, 0.9)',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                  unicodeBidi: 'plaintext',
                  textAlign: 'start',
                }}
              >
                {mission.text}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes mhLoseIn {
          0%   { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes mhLoseShake {
          0%   { transform: translateX(0) scale(1.08); }
          20%  { transform: translateX(-8px) scale(1.04); }
          40%  { transform: translateX(7px) scale(1.02); }
          60%  { transform: translateX(-4px) scale(1); }
          80%  { transform: translateX(2px) scale(1); }
          100% { transform: translateX(0) scale(1); }
        }
        @keyframes mhCardGlow {
          0%   { box-shadow: 0 8px 28px rgba(0, 0, 0, 0.55), 0 0 44px rgba(255, 106, 0, 0.45); }
          100% { box-shadow: 0 8px 28px rgba(0, 0, 0, 0.55), 0 0 22px rgba(255, 106, 0, 0.08); }
        }
        @keyframes mhSweep {
          0%   { left: -45%; opacity: 1; }
          100% { left: 115%; opacity: 0; }
        }
        @keyframes mhPulse {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.45; }
        }
      `}</style>
    </>
  );
}
