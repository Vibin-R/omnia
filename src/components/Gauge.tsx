/** Half-circle gauge made of five segments, each worth 20%. */
export function Gauge({ percent, caption }: { percent: number; caption: string }) {
  const colors = ["#e3ee7a", "#c3e05c", "#a6d24a", "#8cc63f", "#6fb038"];
  return (
    <div className="relative mx-auto w-full max-w-56">
      <svg viewBox="0 0 200 108" role="img" aria-label={`${percent}% ${caption}`}>
        {colors.map((color, i) => {
          const filled = Math.max(0, Math.min(1, (percent - i * 20) / 20));
          // pathLength lets each segment be measured as 0..180 degrees.
          const arc = { d: "M 16 100 A 84 84 0 0 1 184 100", fill: "none", strokeWidth: 26, pathLength: 180 };
          return (
            <g key={color}>
              <path {...arc} stroke="var(--color-canvas)" strokeDasharray={`0 ${i * 36 + 1} 34 360`} />
              {filled > 0 && <path {...arc} stroke={color} strokeDasharray={`0 ${i * 36 + 1} ${34 * filled} 360`} />}
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <p className="text-2xl leading-none font-bold">{percent}%</p>
        <p className="text-[11px] text-muted">{caption}</p>
      </div>
    </div>
  );
}
