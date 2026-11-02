"use client";

export default function Timer({ interialtimer, phase }: { interialtimer: number; phase: "day" | "night" }) {
  const mm = String(Math.floor(interialtimer / 60)).padStart(2, "0");
  const ss = String(interialtimer % 60).padStart(2, "0");
  const isLow = interialtimer <= 10;
  const isDay = phase === "day";

  return (
    <div id="timer-container">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        {/* Phase indicator */}
        <div style={{
          fontSize: 12,
          fontFamily: "Consolas, 'Courier New', monospace",
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: isDay ? '#f1c40f' : '#8e9cc0',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: isDay ? '#f1c40f' : '#8e9cc0',
            boxShadow: `0 0 8px ${isDay ? 'rgba(241,196,15,0.5)' : 'rgba(142,156,192,0.5)'}`,
            display: 'inline-block',
          }} />
          {isDay ? "DAY" : "NIGHT"}
        </div>

        {/* Timer digits */}
        <div style={{
          fontFamily: "Consolas, 'Courier New', monospace",
          fontSize: 34, fontWeight: 700, letterSpacing: '0.06em',
          color: isLow ? '#e74c3c' : 'rgba(255,255,255,0.88)',
          textShadow: isLow ? '0 0 20px rgba(231,76,60,0.5)' : '0 1px 4px rgba(0,0,0,0.6)',
          lineHeight: 1,
        }}>
          {mm}:{ss}
        </div>

        {/* Night hints */}
        {!isDay && (
          <div style={{
            fontSize: 11,
            fontFamily: "Consolas, 'Courier New', monospace",
            color: 'rgba(255,255,255,0.3)',
            lineHeight: 1.5,
            textAlign: 'right',
          }}>
            <div>[Z] Sleep</div>
            <div>[E] Talk</div>
          </div>
        )}
      </div>

      {isLow && (
        <style>{`
          #timer-container { animation: timerPulse 0.5s ease-in-out infinite alternate; }
          @keyframes timerPulse { 0% { opacity: 1; } 100% { opacity: 0.55; } }
        `}</style>
      )}
    </div>
  );
}
