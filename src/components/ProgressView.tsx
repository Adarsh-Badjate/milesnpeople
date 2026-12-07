"use client";
import Link from "next/link";
import { useState } from "react";
import Heatmap, { Legend, cellState } from "./Heatmap";
import { TOTAL_DAYS, dayNumber, prettyDate } from "@/lib/program";
import { summarize, type Scores } from "@/lib/streak";

type Rate = { id: string; label: string; hit: number; eligible: number };

function WeightChart({ points }: { points: { date: string; kg: number }[] }) {
  const W = 320, H = 150, L = 26, R = 6, T = 8, B = 22;
  const kgs = points.map((p) => p.kg);
  const lo = Math.floor(Math.min(...kgs) - 0.3), hi = Math.ceil(Math.max(...kgs) + 0.3);
  const t0 = Date.parse(points[0].date), t1 = Date.parse(points.at(-1)!.date);
  const x = (d: string) => L + ((Date.parse(d) - t0) / Math.max(1, t1 - t0)) * (W - L - R);
  const y = (k: number) => T + (1 - (k - lo) / Math.max(0.1, hi - lo)) * (H - T - B);
  const ticks = [hi, (hi + lo) / 2, lo].map((v) => +v.toFixed(1));
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(p.date).toFixed(1)},${y(p.kg).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Weight trend">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--line)" />
          <text x={0} y={y(t) + 3} className="m" fontSize="9" fill="var(--muted)">{t}</text>
        </g>
      ))}
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth="1.8" strokeLinejoin="round" />
      {points.map((p) => (
        <circle key={p.date} cx={x(p.date)} cy={y(p.kg)} r="2.6" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.5">
          <title>{`${prettyDate(p.date)}: ${p.kg} kg`}</title>
        </circle>
      ))}
      <text x={L} y={H - 4} className="m" fontSize="9" fill="var(--muted)">{prettyDate(points[0].date, { day: "numeric", month: "short" })}</text>
      <text x={W - R} y={H - 4} textAnchor="end" className="m" fontSize="9" fill="var(--muted)">{prettyDate(points.at(-1)!.date, { day: "numeric", month: "short" })}</text>
    </svg>
  );
}

export default function ProgressView({ today, scores, weights, rates }: { today: string; scores: Scores; weights: { date: string; kg: number }[]; rates: Rate[] }) {
  const [sel, setSel] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const s = summarize(scores, today);
  const done = Math.max(0, dayNumber(today) - 1);
  const winRate = done ? Math.round(((s.won - ((scores[today] ?? 0) >= 80 ? 1 : 0)) / done) * 100) : 0;

  const ranked = rates.filter((r) => r.eligible > 0).map((r) => ({ ...r, pct: Math.round((r.hit / r.eligible) * 100) })).sort((a, b) => a.pct - b.pct);
  const shown = all ? ranked : ranked.slice(0, 8);

  const selState = sel ? cellState(sel, today, scores) : null;
  const first = weights[0], last = weights.at(-1);
  const delta = first && last ? +(last.kg - first.kg).toFixed(1) : 0;
  const weeks = first && last ? (Date.parse(last.date) - Date.parse(first.date)) / (7 * 86400000) : 0;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-3 px-4 pb-28 pt-5 md:pb-12">
      <header className="px-1 pb-1">
        <h1 className="text-[28px] font-bold tracking-[-0.02em]">Progress</h1>
        <p className="m mt-1 text-[13px]">
          <span className="text-accent">{s.won} won</span> · <span className={s.lost ? "text-bad" : "text-muted"}>{s.lost} lost</span>
          <span className="text-muted"> · {Math.max(0, TOTAL_DAYS - dayNumber(today))} to go{done ? ` · ${winRate}% win rate` : ""}</span>
        </p>
      </header>

      <section className="card flex flex-col gap-4 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[17px] font-semibold">The 112</span>
          <span className="lbl">Tap a day</span>
        </div>
        <Heatmap scores={scores} today={today} labels selected={sel} onSelect={setSel} />
        <Legend />
        {sel && selState && (
          <div className={`rise flex items-center justify-between gap-3 rounded-xl border p-3.5 ${selState === "won" ? "border-accent/50 bg-accent/12" : selState === "today" ? "border-line-strong bg-surface-2" : "border-bad/50 bg-bad/12"}`}>
            <div>
              <p className="text-[15px] font-semibold">
                {prettyDate(sel, { weekday: "short", day: "numeric", month: "short" })} · Day {dayNumber(sel)}
              </p>
              <p className={`m text-[13px] ${selState === "won" ? "text-accent" : selState === "today" ? "text-muted" : "text-bad"}`}>
                {scores[sel] ?? 0} · {selState === "won" ? "won" : selState === "today" ? "in play" : scores[sel] === undefined ? "not logged" : "lost"}
              </p>
            </div>
            <Link href={`/?d=${sel}`} className="press grid h-11 place-items-center rounded-xl border border-line-strong bg-surface-2 px-4 text-sm font-semibold">
              Open day
            </Link>
          </div>
        )}
      </section>

      <section className="card flex flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[17px] font-semibold">Weight</span>
          {weights.length > 1 && (
            <span className={`m text-[13px] ${delta <= 0 ? "text-accent" : "text-bad"}`}>
              {delta > 0 ? "+" : delta < 0 ? "−" : "±"}
              {Math.abs(delta)} kg since Day 1
            </span>
          )}
        </div>
        {weights.length > 1 ? (
          <>
            <p className="m">
              <span className="text-[44px] font-semibold leading-none tracking-[-0.03em]">{last!.kg}</span>
              <span className="text-[13px] text-muted"> kg · from {first!.kg}</span>
            </p>
            <WeightChart points={weights} />
            <p className="m text-xs text-muted">
              {weights.length} weigh-ins{weeks >= 1 ? ` · ~${Math.abs(delta / weeks).toFixed(2)} kg/week` : ""}
            </p>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-line-strong p-4">
            <svg width="120" height="20" viewBox="0 0 120 20" fill="none" className="mb-3">
              <circle cx="3" cy="16" r="2.5" fill="var(--accent)" />
              <path d="M8 15c12-2 20 0 30-1s16 1 24-4 18-3 26-6 16-2 28-3" stroke="var(--line-strong)" strokeDasharray="3 3" />
            </svg>
            <p className="text-[15px] font-semibold">Log weight on 2 days to see the trend</p>
            <p className="mt-1 text-[13px] text-muted">{weights.length} of 2 logged. Same scale, same time, after waking.</p>
          </div>
        )}
      </section>

      <section className="card flex flex-col p-4">
        <div className="mb-1 flex items-baseline justify-between">
          <span className="text-[17px] font-semibold">Where you slip</span>
          <span className="lbl">Worst first</span>
        </div>
        {ranked.length === 0 ? (
          <div className="mt-2 rounded-xl border border-dashed border-line-strong p-4">
            <p className="text-[15px] font-semibold">No slips ranked yet</p>
            <p className="mt-1 text-[13px] text-muted">Finish Day 1. Hit rates start counting tomorrow.</p>
          </div>
        ) : (
          <>
            {shown.map((r) => {
              const [tc, bc] = r.pct >= 80 ? ["text-accent", "bg-accent"] : r.pct >= 50 ? ["text-warn", "bg-warn"] : ["text-bad", "bg-bad"];
              return (
                <div key={r.id} className="flex flex-col gap-2 border-t border-line py-3 first:border-t-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-medium">{r.label}</span>
                    <span className={`m text-[13px] font-semibold ${tc}`}>{r.pct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-line">
                    <div className={`h-full rounded-full ${bc}`} style={{ width: `${r.pct}%` }} />
                  </div>
                  <span className="m text-xs text-muted">
                    {r.hit} of {r.eligible} days
                  </span>
                </div>
              );
            })}
            {ranked.length > 8 && (
              <button onClick={() => setAll((a) => !a)} className="press mt-2 h-12 rounded-xl border border-line-strong text-[15px] font-semibold">
                {all ? "Show worst 8" : `Show all ${ranked.length}`}
              </button>
            )}
          </>
        )}
      </section>
    </main>
  );
}
