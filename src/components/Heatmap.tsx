"use client";
import Link from "next/link";
import { GOAL, allProgramDays, dayNumber, dow, prettyDate, weekStart } from "@/lib/program";
import { WIN } from "@/lib/score";
import type { Scores } from "@/lib/streak";

export type Cell = "won" | "warn" | "lost" | "today" | "future";

export function cellState(d: string, today: string, scores: Scores): Cell {
  const s = scores[d];
  if (s !== undefined && s >= WIN) return "won";
  if (d > today) return "future";
  if (d === today) return "today";
  if (s !== undefined && s >= 50) return "warn";
  return "lost";
}

const CLS: Record<Cell, string> = {
  won: "bg-accent",
  warn: "bg-warn relative after:absolute after:right-0 after:top-0 after:size-[5px] after:rounded-tr-[3px] after:bg-bad after:[clip-path:polygon(0_0,100%_0,100%_100%)]",
  lost: "bg-bad",
  today: "border-[1.5px] border-text bg-transparent",
  future: "bg-surface-2",
};

function weeks() {
  const out: { start: string; days: (string | null)[] }[] = [];
  for (const d of allProgramDays()) {
    const w = weekStart(d);
    if (!out.length || out[out.length - 1].start !== w) out.push({ start: w, days: Array(7).fill(null) });
    out[out.length - 1].days[(dow(d) + 6) % 7] = d;
  }
  return out;
}

export default function Heatmap({
  scores,
  today,
  selected,
  onSelect,
  labels = false,
}: {
  scores: Scores;
  today: string;
  selected?: string | null;
  onSelect?: (d: string) => void;
  labels?: boolean;
}) {
  const ws = weeks();
  const cols = ws.length + 1;
  const months = ws.map((w, i) => {
    const mo = prettyDate(w.days.find(Boolean)!, { month: "short" });
    const prev = i ? prettyDate(ws[i - 1].days.find(Boolean)!, { month: "short" }) : "";
    return mo !== prev ? mo : "";
  });
  return (
    <div className="flex gap-2">
      {labels && (
        <div className="grid shrink-0 gap-[3px] pt-[18px]" style={{ gridTemplateRows: "repeat(7, minmax(0,1fr))" }}>
          {["M", "", "W", "", "F", "", "S"].map((l, i) => (
            <span key={i} className="m flex items-center text-[10px] text-muted">{l}</span>
          ))}
        </div>
      )}
      <div className="min-w-0 flex-1">
        {labels && (
          <div className="mb-1 grid h-[14px] gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
            {ws.map((w, i) => (
              <span key={w.start} className="m overflow-visible whitespace-nowrap text-[10px] text-muted">{months[i]}</span>
            ))}
          </div>
        )}
        <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
          {ws.map((w) => (
            <div key={w.start} className="grid gap-[3px]">
              {w.days.map((d, j) => {
                if (!d) return <div key={j} className="aspect-square" />;
                const st = cellState(d, today, scores);
                const cls = `aspect-square rounded-[3px] ${CLS[st]} ${selected === d ? "outline outline-2 outline-offset-1 outline-text" : ""}`;
                const title = `Day ${dayNumber(d)} · ${prettyDate(d)}${scores[d] !== undefined ? ` · ${scores[d]}` : ""}`;
                if (d > today) return <div key={j} className={cls} title={title} />;
                return onSelect ? (
                  <button key={j} className={cls} title={title} aria-label={title} onClick={() => onSelect(d)} />
                ) : (
                  <Link key={j} href={`/?d=${d}`} className={cls} title={title} aria-label={title} />
                );
              })}
            </div>
          ))}
          <div className="grid gap-[3px]">
            {Array.from({ length: 6 }, (_, j) => <div key={j} className="aspect-square" />)}
            <div
              className={`grid aspect-square place-items-center rounded-[3px] border-[1.5px] ${today >= GOAL ? "border-accent bg-accent text-ink" : "border-accent text-accent"}`}
              title="28 March 2027"
            >
              <svg viewBox="0 0 16 16" className="size-[70%]" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 13.5h10M3.5 13.5V8.5h9v5M8 8.5V6M8 3.5v.01" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Legend() {
  const items: [Cell, string][] = [["won", "won"], ["warn", "50-79 (lost)"], ["lost", "lost / not logged"], ["today", "today"]];
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-muted">
      {items.map(([c, l]) => (
        <span key={c} className="flex items-center gap-1.5">
          <i className={`size-2.5 rounded-[2px] ${c === "today" ? "border border-text" : c === "warn" ? "bg-warn" : CLS[c]}`} />
          {l}
        </span>
      ))}
    </div>
  );
}
