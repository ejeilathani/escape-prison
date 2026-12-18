'use client';
import { useEffect, useRef } from 'react';

import { describeItem, groupItems } from '@/app/_utils/dealer/page';

const ORANGE = '#ff6a00';
const mono = "Consolas, 'Courier New', monospace";

const colStyle = {
  flex: 1,
  minWidth: 0,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  paddingRight: 4,
};

const headStyle = {
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: ORANGE,
  borderBottom: '1px solid rgba(255, 106, 0, 0.25)',
  paddingBottom: 6,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const smallBtn = {
  padding: '3px 10px',
  fontFamily: mono,
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: ORANGE,
  background: 'rgba(255, 106, 0, 0.08)',
  border: '1px solid rgba(255, 106, 0, 0.45)',
  borderRadius: 6,
  cursor: 'pointer',
};

const Slot = ({ itemKey, qty, onClick }) => {
  const { name, img } = describeItem(itemKey);
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      title={name}
      style={{
        position: 'relative', width: 84, padding: 6,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
        fontFamily: mono, fontSize: 11, color: 'rgba(255,255,255,0.85)',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.14)', borderRadius: 8, cursor: 'pointer',
      }}
    >
      {img ? (
        <img src={img} alt="" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 6 }} />
      ) : (
        <div style={{ width: 56, height: 56, borderRadius: 6, background: 'rgba(255,255,255,0.08)' }} />
      )}
      <span style={{ lineHeight: 1.15, textAlign: 'center', wordBreak: 'break-word' }}>{name}</span>
      {qty > 1 && (
        <span style={{
          position: 'absolute', top: 3, right: 5, fontSize: 12, fontWeight: 700, color: ORANGE,
        }}>
          x{qty}
        </span>
      )}
    </button>
  );
};

/*------------------------------------------------------------------
  StashBox - the chest under the bed.
  items / stash = arrays of item keys (the same strings as the inventory).
  Click an item to move ONE copy to the other side; the buttons move everything.
------------------------------------------------------------------*/
export default function StashBox({ items, setItems, stash, setStash, onClose }) {
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    const key = (e) => {
      if (e.code !== 'Escape' && !(e.code === 'KeyE' && !e.repeat)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.code === 'KeyE' && e.repeat) return;
      close.current();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, []);

  const toStash = (key) => {
    const i = items.indexOf(key);
    if (i < 0) return;
    const next = items.slice();
    next.splice(i, 1);
    setItems(next);
    setStash([...stash, key]);
  };

  const toInventory = (key) => {
    const i = stash.indexOf(key);
    if (i < 0) return;
    const next = stash.slice();
    next.splice(i, 1);
    setStash(next);
    setItems([...items, key]);
  };

  const storeAll = () => {
    if (!items.length) return;
    setStash([...stash, ...items]);
    setItems([]);
  };

  const takeAll = () => {
    if (!stash.length) return;
    setItems([...items, ...stash]);
    setStash([]);
  };

  const mine = groupItems(items);
  const stored = groupItems(stash);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'absolute', inset: 0, zIndex: 120,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
      }}
    >
      <div style={{
        position: 'relative', display: 'flex', gap: 16, padding: 24,
        width: '80%', height: '70%', boxSizing: 'border-box',
        background: 'rgba(10, 12, 16, 0.92)',
        border: '1px solid rgba(255, 106, 0, 0.2)', borderRadius: 14,
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        color: 'rgba(255, 255, 255, 0.9)', fontFamily: mono, fontSize: 13,
      }}>
        {/* inventory */}
        <div style={colStyle}>
          <div style={headStyle}>
            <span>Inventory ({items.length})</span>
            <button style={smallBtn} onClick={storeAll}>Store all →</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {mine.length === 0 && <span style={{ opacity: 0.4 }}>Empty</span>}
            {mine.map(([key, qty]) => (
              <Slot key={key} itemKey={key} qty={qty} onClick={() => toStash(key)} />
            ))}
          </div>
        </div>

        <div style={{ width: 1, background: 'rgba(255, 106, 0, 0.2)' }} />

        {/* stash */}
        <div style={colStyle}>
          <div style={headStyle}>
            <button style={smallBtn} onClick={takeAll}>← Take all</button>
            <span>Under the bed ({stash.length})</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {stored.length === 0 && <span style={{ opacity: 0.4 }}>Nothing hidden here</span>}
            {stored.map(([key, qty]) => (
              <Slot key={key} itemKey={key} qty={qty} onClick={() => toInventory(key)} />
            ))}
          </div>
        </div>

        <button
          aria-label="Close"
          onClick={(e) => { e.stopPropagation(); close.current(); }}
          style={{
            position: 'absolute', top: -14, right: -14, width: 36, height: 36,
            fontSize: 18, fontWeight: 700, lineHeight: 1, cursor: 'pointer',
            color: '#fff', background: '#1b1511',
            border: '1px solid rgba(255,255,255,0.3)', borderRadius: 18,
          }}
        >
          ✕
        </button>

        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 6, textAlign: 'center',
          fontSize: 11, opacity: 0.45,
        }}>
          Click an item to move one · [E] / [Esc] to close
        </div>
      </div>
    </div>
  );
}
