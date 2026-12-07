export function scoreColor(score: number) {
  return score >= 80 ? "var(--accent)" : score >= 50 ? "var(--warn)" : "var(--bad)";
}

export default function ScoreRing({ score, size = 132, stroke = 10, won = false }: { score: number; size?: number; stroke?: number; won?: boolean }) {
  const r = (size - stroke) / 2 - 1;
  const c = 2 * Math.PI * r;
  const color = scoreColor(score);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          className="arc"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={won ? stroke + 1 : stroke}
          strokeLinecap="round"
          strokeDasharray={`${(c * Math.min(100, score)) / 100} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" role="img" aria-label={`Score ${score} of 100`}>
        <span className="m font-semibold leading-none tracking-[-0.03em]" style={{ color, fontSize: size / 3 }}>
          {score}
        </span>
        <span className="m text-[11px] text-muted">/100</span>
      </div>
    </div>
  );
}
