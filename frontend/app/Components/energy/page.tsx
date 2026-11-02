'use client';

export default function Energy({ energy, canSkip }: { energy: number; canSkip: boolean }) {
  const isLow = energy <= 30;
  const barColor = isLow
    ? 'linear-gradient(90deg, #e74c3c, #c0392b)'
    : 'linear-gradient(90deg, #f39c12, #ff6a00)';

  return (
    <div style={{
      position: 'absolute', top: 68, left: 24, width: 190, zIndex: 130,
      pointerEvents: 'none',
      fontFamily: "Consolas, 'Courier New', monospace",
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        marginBottom: 4,
      }}>
        <span style={{
          fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.5)',
        }}>Energy</span>
        <span style={{
          fontSize: 13, fontWeight: 700,
          color: isLow ? '#e74c3c' : '#ff6a00',
        }}>{Math.round(energy)}</span>
      </div>
      <div style={{
        height: 5,
        background: 'rgba(255,255,255,0.07)',
        borderRadius: 3,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.08)',
      }}>
        <div style={{
          width: `${energy}%`, height: '100%',
          background: barColor,
          borderRadius: 3,
          transition: 'width 0.5s linear',
          boxShadow: isLow ? '0 0 8px rgba(231,76,60,0.35)' : '0 0 6px rgba(255,106,0,0.25)',
        }} />
      </div>
      {canSkip && (
        <div style={{
          marginTop: 6, fontSize: 11,
          color: 'rgba(255,255,255,0.4)',
        }}>
          [Z] Skip to next phase
        </div>
      )}
    </div>
  );
}
