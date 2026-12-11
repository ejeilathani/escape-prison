'use client';
import { useEffect, useState } from 'react';
import { loadSettings } from '@/app/_utils/settings';

export default function NpcChat({ sentence }) {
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
    <div style={{
      position: 'absolute', width: '94%', zIndex: 111,
      bottom: 20, left: '50%', transform: 'translateX(-50%)',
      background: 'rgba(0, 0, 0, 0.78)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      border: '1px solid rgba(255, 106, 0, 0.18)',
      borderRadius: 12,
      padding: '22px 30px',
      fontFamily: "Consolas, 'Courier New', monospace",
      fontSize: 19,
      lineHeight: 1.65,
      color: 'rgba(255, 255, 255, 0.9)',
      maxHeight: '26%',
      overflow: 'hidden',
    }}>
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
      <div style={{
        position: 'absolute', bottom: 8, right: 18,
        fontSize: 10, color: 'rgba(255,255,255,0.22)',
        letterSpacing: '0.08em',
      }}>
        click to continue
      </div>
    </div>
  );
}
