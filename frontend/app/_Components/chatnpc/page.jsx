'use client';
import { useEffect, useState } from 'react';
import { loadSettings } from '@/app/_utils/settings';

export default function NpcChat({ sentence, onAdvance }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    if (!sentence) return;
    if (loadSettings().chatSkip === 'fast') {
      setDisplayed(sentence);
      setDone(true);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i++;
      if (i >= sentence.length) {
        setDisplayed(sentence);
        setDone(true);
        clearInterval(id);
      } else {
        setDisplayed(sentence.slice(0, i));
      }
    }, 22);
    return () => clearInterval(id);
  }, [sentence]);

  const colonIdx = displayed.indexOf(':');
  const speaker = colonIdx > 0 ? displayed.slice(0, colonIdx) : null;
  const text = colonIdx > 0 ? displayed.slice(colonIdx + 1) : displayed;

  return (
    <div
      style={{
        position: 'absolute', inset: 0, zIndex: 111,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        padding: 'max(8px, env(safe-area-inset-top)) max(3%, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(3%, env(safe-area-inset-left))',
        boxSizing: 'border-box', touchAction: 'pan-y', userSelect: 'none',
      }}
      onClick={(event) => { event.stopPropagation(); onAdvance(); }}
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
        maxHeight: '85%',
      }}>
        <div style={{ minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain' }}>
        {speaker && (
          <span style={{
            color: '#ff6a00', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.06em',
          }}>
            {speaker}:
          </span>
        )}
        <span>{text}</span>
        {!done && (
          <span style={{
            display: 'inline-block', width: 2, height: 17,
            background: 'rgba(255,255,255,0.7)',
            marginLeft: 3, verticalAlign: 'middle',
            animation: 'blink 0.6s step-end infinite',
          }} />
        )}
        </div>
        <button type="button" style={{
          flexShrink: 0, alignSelf: 'flex-end', minHeight: 44, padding: '0 12px',
          background: 'transparent', border: 0, color: '#ffad73', cursor: 'pointer',
          font: 'bold 14px monospace', touchAction: 'manipulation',
        }}>
          Continue ▸
        </button>
      </div>
    </div>
  );
}
