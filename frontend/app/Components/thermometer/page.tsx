export default function Thermometer({ fillref, color, label, left }: any) {
  return (
    <div style={{
      position: 'absolute', top: 100, left,
      zIndex: 12, display: 'flex', flexDirection: 'column',
      alignItems: 'center', pointerEvents: 'none',
      fontFamily: "Consolas, 'Courier New', monospace",
      visibility: 'hidden',
    }}>
      <span style={{
        fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.45)', marginBottom: 4,
      }}>{label}</span>
      <div style={{
        width: 12, height: 130,
        background: 'rgba(0,0,0,0.45)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '6px 6px 0 0',
        overflow: 'hidden', display: 'flex', alignItems: 'flex-end',
        backdropFilter: 'blur(4px)',
      }}>
        <div ref={fillref} style={{
          width: '100%', height: '0%',
          background: `linear-gradient(0deg, ${color}, ${color}cc)`,
          transition: 'height 0.15s linear',
          boxShadow: `0 0 8px ${color}55`,
        }} />
      </div>
      <div style={{
        width: 20, height: 20, borderRadius: '50%',
        background: color, border: '2px solid rgba(255,255,255,0.15)',
        marginTop: -2,
        boxShadow: `0 0 10px ${color}44`,
      }} />
    </div>
  );
}
