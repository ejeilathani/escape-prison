export default function Aim() {
  const line = (style: React.CSSProperties) => (
    <div style={{
      position: 'absolute',
      background: 'rgba(255,255,255,0.65)',
      boxShadow: '0 0 3px rgba(0,0,0,0.5)',
      borderRadius: 1,
      ...style,
    }} />
  );

  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)',
      pointerEvents: 'none', zIndex: 10,
      width: 28, height: 28,
    }}>
      {/* Center dot */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 3, height: 3, borderRadius: '50%',
        background: 'rgba(255,255,255,0.85)',
        boxShadow: '0 0 5px rgba(0,0,0,0.5)',
      }} />
      {/* Top */}
      {line({ top: 0, left: '50%', transform: 'translateX(-50%)', width: 2, height: 9 })}
      {/* Bottom */}
      {line({ bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 2, height: 9 })}
      {/* Left */}
      {line({ left: 0, top: '50%', transform: 'translateY(-50%)', width: 9, height: 2 })}
      {/* Right */}
      {line({ right: 0, top: '50%', transform: 'translateY(-50%)', width: 9, height: 2 })}
    </div>
  );
}
