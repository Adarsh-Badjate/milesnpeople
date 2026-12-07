"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { addSlipNote, saveDay, saveWeekly } from "@/app/actions";
import { useSave } from "./Shell";
import ScoreRing from "./ScoreRing";
import Heatmap from "./Heatmap";
import {
  GOAL,
  METRICS,
  PHASES,
  START,
  TOTAL_DAYS,
  WEEKLY,
  addDays,
  dayNumber,
  habitsFor,
  mealDayFor,
  prettyDate,
  workoutFor,
  type MetricKey,
} from "@/lib/program";
import { WIN, metricChecks, scoreDay } from "@/lib/score";
import { summarize, type Scores } from "@/lib/streak";

type DayData = { habits: Record<string, boolean>; metrics: Record<string, number | null>; notes: string };

export type TodayProps = {
  today: string;
  date: string;
  initial: DayData;
  logged: boolean;
  scores: Scores;
  weightKg: number;
  firstWeight: number | null;
  weekStart: string;
  weekly: Record<string, number>;
  yesterday: { date: string; score: number | null; habits: Record<string, boolean>; notes: string } | null;
};

const TARGET_MS = Date.parse("2027-03-28T00:00:00+05:30");

// ---------- time ----------
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setNow(Date.now());
      t = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    const vis = () => {
      clearTimeout(t);
      if (!document.hidden) tick();
    };
    t = setTimeout(tick, 0);
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearTimeout(t);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  return now;
}

const pad = (n: number) => String(n).padStart(2, "0");
function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, totalH: Math.floor(s / 3600) };
}
// Milliseconds until next IST midnight, and the IST hour now.
function istClock(now: number) {
  const ist = now + 5.5 * 3600000;
  const msIntoDay = ((ist % 86400000) + 86400000) % 86400000;
  return { hour: Math.floor(msIntoDay / 3600000), toMidnight: 86400000 - msIntoDay };
}

// ---------- small pieces ----------
function Check({ on }: { on: boolean }) {
  return (
    <span
      className={`box relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-[8px] border-[1.5px] ${
        on ? "border-accent" : "border-muted"
      }`}
    >
      {on && <span className="fill-in absolute inset-0 bg-accent" />}
      {on && (
        <svg viewBox="0 0 16 16" className="relative size-4 text-ink" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path className="check-path" d="M3 8.5l3.2 3L13 4.5" />
        </svg>
      )}
    </span>
  );
}

function Hero({ now, today, lostDays, scores }: { now: number | null; today: string; lostDays: string[]; scores: Scores }) {
  const n = Math.max(1, Math.min(TOTAL_DAYS, dayNumber(today)));
  const t = split(now === null ? 0 : TARGET_MS - now);

  if (today >= GOAL) {
    const s = summarize(scores, addDays(GOAL, -1));
    return (
      <section className="card flex flex-col gap-4 p-5">
        <span className="lbl">Sunday · 28 March 2027</span>
        <span className="m text-[88px] font-semibold leading-[0.85] tracking-[-0.055em]">
          28<span className="text-accent">.</span>03
        </span>
        <span className="text-xl font-bold">You showed up.</span>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-line bg-surface-2 p-3">
            <p className="lbl">Won</p>
            <p className="m mt-1 text-2xl font-semibold text-accent">{s.won}/112</p>
          </div>
          <div className="rounded-xl border border-line bg-surface-2 p-3">
            <p className="lbl">Lost</p>
            <p className="m mt-1 text-2xl font-semibold text-bad">{s.lost}</p>
          </div>
        </div>
        <Link href="/progress" className="press grid h-12 place-items-center rounded-xl border border-line-strong font-semibold">
          See the 112
        </Link>
      </section>
    );
  }

  if (n >= 106) {
    const last7 = Array.from({ length: 7 }, (_, i) => addDays(GOAL, i - 7));
    return (
      <section className="flex flex-col gap-4 rounded-[18px] border border-accent bg-surface p-5">
        <div className="flex items-center justify-between">
          <span className="lbl">Hours until 28 March 2027</span>
          <span className="m text-xs text-accent">FINAL WEEK</span>
        </div>
        <div>
          <span className="m text-[96px] font-semibold leading-[0.85] tracking-[-0.055em]">
            {now === null ? "··" : t.totalH}
            <span className="text-muted">:</span>
            {now === null ? "··" : pad(t.m)}
          </span>
          <p className="m mt-1 text-xl text-muted">:{now === null ? "··" : pad(t.s)}</p>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {last7.map((d) => {
            const sc = scores[d];
            const cls =
              d > today ? "bg-surface-2" : d === today ? "border-[1.5px] border-text" : sc !== undefined && sc >= WIN ? "bg-accent" : sc !== undefined && sc >= 50 ? "bg-warn" : "bg-bad";
            return <span key={d} className={`h-7 rounded-md ${cls}`} title={prettyDate(d)} />;
          })}
        </div>
        <p className="m text-xs text-muted">
          Day {n}/{TOTAL_DAYS} · {TOTAL_DAYS - n} days left after today
        </p>
      </section>
    );
  }

  return (
    <section className="card flex flex-col gap-3.5 p-5">
      <div className="flex items-center justify-between">
        <span className="lbl">Until 28 March 2027 · shredded</span>
        <span className="m text-xs text-muted">
          Day {n}/{TOTAL_DAYS}
        </span>
      </div>
      <div className="flex items-end gap-3">
        <span className="m text-[120px] font-semibold leading-[0.8] tracking-[-0.055em]">{now === null ? "···" : t.d}</span>
        <div className="flex flex-col gap-1 pb-1">
          <span className="text-[13px] text-muted">days</span>
          <span className="m text-[26px] font-medium leading-none">{now === null ? "--:--:--" : `${pad(t.h)}:${pad(t.m)}:${pad(t.s)}`}</span>
        </div>
      </div>
      <div className="relative h-1.5 overflow-hidden rounded-full bg-line">
        <div className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${(n / TOTAL_DAYS) * 100}%` }} />
        {lostDays.map((d) => (
          <span key={d} className="absolute inset-y-0 w-[3px] bg-bad" style={{ left: `${((dayNumber(d) - 0.5) / TOTAL_DAYS) * 100}%` }} />
        ))}
      </div>
      <div className="m flex justify-between text-[11px]">
        <span className="text-muted">6 Dec</span>
        <span className={lostDays.length ? "text-bad" : "text-muted"}>{lostDays.length} lost</span>
        <span className="text-muted">27 Mar</span>
      </div>
    </section>
  );
}

function Tile({ label, value, sub, tone = "default" }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: "default" | "bad" | "dim" | "risk" | "won" }) {
  const box = {
    default: "border-line bg-surface",
    bad: "border-bad/50 bg-bad/12",
    dim: "border-line bg-surface",
    risk: "border-warn bg-surface",
    won: "border-accent/50 bg-accent/12",
  }[tone];
  const lbl = tone === "bad" ? "!text-bad" : tone === "risk" ? "!text-warn" : tone === "won" ? "!text-accent" : "";
  const val = tone === "bad" ? "text-bad" : tone === "dim" ? "text-faint" : tone === "risk" ? "text-warn" : "";
  return (
    <div className={`flex flex-col gap-2.5 rounded-[18px] border p-3.5 ${box}`}>
      <span className={`lbl ${lbl}`}>{label}</span>
      <span className={`m text-[28px] font-semibold leading-none ${val}`}>
        {value}
        {sub}
      </span>
    </div>
  );
}

// ---------- main ----------
export default function Today(p: TodayProps) {
  const { set: setSave } = useSave();
  const now = useNow();
  const [habits, setHabits] = useState(p.initial.habits);
  const [metrics, setMetrics] = useState(p.initial.metrics);
  const [notes, setNotes] = useState(p.initial.notes);
  const [touched, setTouched] = useState(p.logged);
  const [weekly, setWeekly] = useState(p.weekly);
  const [slip, setSlip] = useState("");
  const [slipDone, setSlipDone] = useState(false);
  const [, start] = useTransition();
  const first = useRef(true);

  const isToday = p.date === p.today;
  const list = useMemo(() => habitsFor(p.date), [p.date]);
  const workout = workoutFor(p.date);
  const meals = mealDayFor(p.date);
  const w = (typeof metrics.weight === "number" && metrics.weight > 0 ? metrics.weight : p.weightKg) || p.weightKg;
  const score = scoreDay(p.date, habits, metrics, w);
  const checks = metricChecks(p.date, metrics, w);
  const hDone = list.filter((h) => habits[h.id]).length;
  const nHit = checks.filter((c) => c.hit).length;
  const won = score >= WIN;

  const scores = useMemo(() => (touched ? { ...p.scores, [p.date]: score } : p.scores), [p.scores, p.date, score, touched]);
  const s = summarize(scores, p.today);

  // "Won, then lost" memory + one sweep per win.
  const [prevWon, setPrevWon] = useState(won);
  const [lostAfterWin, setLostAfterWin] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  if (won !== prevWon) {
    setPrevWon(won);
    setLostAfterWin(!won);
    if (won) setSweepKey((k) => k + 1);
  }
  useEffect(() => {
    if (sweepKey > 0) navigator.vibrate?.([10, 40, 10]);
  }, [sweepKey]);

  // Autosave.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSave("saving");
    let retry: ReturnType<typeof setTimeout>;
    const run = () =>
      start(async () => {
        try {
          await saveDay({ date: p.date, habits, metrics, notes });
          setSave("saved");
        } catch {
          setSave("offline");
          retry = setTimeout(run, 4000);
        }
      });
    const t = setTimeout(run, 600);
    return () => {
      clearTimeout(t);
      clearTimeout(retry);
    };
  }, [p.date, habits, metrics, notes, setSave]);

  const toggle = (id: string) => {
    setTouched(true);
    navigator.vibrate?.(8);
    setHabits((h) => ({ ...h, [id]: !h[id] }));
  };
  const setMetric = (k: MetricKey, v: string) => {
    setTouched(true);
    setMetrics((m) => ({ ...m, [k]: v === "" ? null : Number(v) }));
  };
  const bump = (id: string, d: number) => {
    const next = { ...weekly, [id]: Math.max(0, (weekly[id] ?? 0) + d) };
    setWeekly(next);
    setSave("saving");
    start(async () => {
      try {
        await saveWeekly(p.weekStart, next);
        setSave("saved");
      } catch {
        setSave("offline");
      }
    });
  };

  // Accountability states.
  const clock = now !== null ? istClock(now) : null;
  const atRisk = isToday && clock !== null && clock.hour >= 21 && !won && p.today < GOAL;
  const late = clock !== null && clock.hour >= 23;
  const perHabit = 75 / list.length;
  const open = list.filter((h) => !habits[h.id]);
  const fastest = [...open].sort((a, b) => (b.phase === "night" ? 1 : 0) - (a.phase === "night" ? 1 : 0)).slice(0, 3);
  const habitsNeeded = Math.ceil((WIN - score) / perHabit);

  const y = p.yesterday;
  const reckoning = isToday && y && (y.score ?? 0) < WIN && !y.notes.includes("Slipped:") && !slipDone;
  const yMissed = y ? habitsFor(y.date).filter((h) => !y.habits[h.id]).slice(0, 4).map((h) => h.label.toLowerCase()) : [];

  const pastLost = !isToday && score < WIN;
  const streakWas = summarize(p.scores, addDays(p.today, -2)).streak;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-3 px-4 pb-28 pt-4 md:pb-12">
      {reckoning && y && (
        <section className="relative flex flex-col gap-3 overflow-hidden rounded-[18px] border border-line bg-surface p-5 pt-6">
          <span className="absolute inset-x-0 top-0 h-[3px] bg-bad" />
          <span className="lbl !text-bad">
            Yesterday · Day {dayNumber(y.date)}
          </span>
          <span className="m text-[64px] font-semibold leading-[0.85] tracking-[-0.04em] text-bad">{y.score ?? 0}</span>
          <p className="text-xl font-bold">{y.score === null ? "Not logged." : "Lost."} {streakWas > 0 ? `Streak back to 0.` : ""}</p>
          {yMissed.length > 0 && <p className="text-[13px] text-muted">Missed: {yMissed.join(" · ")}</p>}
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!slip.trim()) return;
              setSlipDone(true);
              start(() => addSlipNote(y.date, slip));
            }}
          >
            <label className="rounded-xl border border-line-strong bg-surface-2 px-3 py-2.5">
              <span className="block text-xs text-muted">What slipped? One line.</span>
              <input value={slip} onChange={(e) => setSlip(e.target.value)} placeholder="Stayed up on my phone…" className="w-full bg-transparent text-[15px] outline-none" />
            </label>
            <button disabled={!slip.trim()} className="press h-12 rounded-xl bg-accent font-bold text-ink disabled:bg-surface-2 disabled:text-faint">
              Face today
            </button>
          </form>
        </section>
      )}

      {atRisk && (
        <section className={`flex flex-col gap-2 rounded-[18px] border bg-warn/10 p-4 ${late ? "border-bad" : "border-warn"}`}>
          <span className="lbl !text-warn">Streak at risk</span>
          <p className="text-[15px] font-bold">{s.streak > 0 ? `${s.streak}-day streak dies at midnight.` : "Today dies at midnight."}</p>
          <span className="m text-[28px] font-semibold leading-none text-warn">
            {clock && `${pad(Math.floor(clock.toMidnight / 3600000))}:${pad(Math.floor((clock.toMidnight % 3600000) / 60000))}:${pad(Math.floor((clock.toMidnight % 60000) / 1000))}`}
          </span>
          <span className="m text-xs text-muted">
            {score}/100 · {WIN - score} points · {habitsNeeded <= open.length ? `${habitsNeeded} habits do it` : "numbers needed too"}
          </span>
          {fastest.length > 0 && (
            <div className="mt-1 rounded-xl border border-line bg-surface p-3">
              <p className="lbl mb-2 !text-[10px]">Fastest points left</p>
              {fastest.map((h) => (
                <button key={h.id} onClick={() => toggle(h.id)} className="hb flex w-full items-center justify-between rounded-lg py-1.5 text-left text-[13px]">
                  {h.label}
                  <span className="m text-accent">+{perHabit.toFixed(1)}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <Hero now={now} today={p.today} lostDays={s.lostDays} scores={scores} />

      <section className="grid grid-cols-2 gap-3">
        <Tile
          label={atRisk && s.streak > 0 ? "Streak · at risk" : "Streak"}
          tone={atRisk && s.streak > 0 ? "risk" : s.streak > 0 && s.streak >= s.best && won && isToday ? "won" : s.streak === 0 ? "dim" : "default"}
          value={s.streak}
          sub={
            atRisk && clock && s.streak > 0 ? (
              <span className="text-[13px] font-normal text-muted">
                {" "}
                · {Math.floor(clock.toMidnight / 3600000)}h {Math.floor((clock.toMidnight % 3600000) / 60000)}m
              </span>
            ) : (
              <span className="text-[13px] font-normal text-muted"> days</span>
            )
          }
        />
        <Tile
          label="Best streak"
          value={s.best}
          sub={
            s.best > 0 && s.streak === s.best ? (
              <span className="text-xs font-normal text-accent"> {s.streak === s.best && won && isToday ? "record" : "ties best"}</span>
            ) : s.best - s.streak <= 2 && s.streak > 0 ? (
              <span className="text-xs font-normal text-accent"> {s.best - s.streak + 1} to beat</span>
            ) : null
          }
        />
        <Tile label="Avg score" value={s.avg} tone={s.avg === 0 ? "dim" : "default"} />
        <Tile label="Lost days" value={s.lost} tone={s.lost > 0 ? "bad" : "dim"} />
      </section>

      <nav aria-label="Change day" className={`flex items-center gap-2 rounded-[18px] border p-1.5 ${pastLost ? "border-bad/60 bg-bad/12" : "border-line bg-surface"}`}>
        <Link
          href={`/?d=${addDays(p.date, -1)}`}
          aria-label="Previous day"
          className={`ctr grid size-11 place-items-center rounded-xl border border-line-strong bg-surface-2 ${p.date <= START ? "pointer-events-none opacity-30" : ""}`}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 3.5L5.5 8l4.5 4.5" /></svg>
        </Link>
        <div className="flex-1 text-center">
          <p className="text-[15px] font-semibold">
            {isToday ? "Today" : prettyDate(p.date, { weekday: "short" })} · {prettyDate(p.date, { day: "numeric", month: "long" })}
          </p>
          <p className={`m text-xs ${pastLost ? "text-bad" : "text-muted"}`}>
            Day {dayNumber(p.date)} · {pastLost ? `LOST · ${score}` : workout ? "Training day" : "Rest day"}
          </p>
        </div>
        <Link
          href={isToday ? "#" : `/?d=${addDays(p.date, 1)}`}
          aria-label="Next day"
          className={`ctr grid size-11 place-items-center rounded-xl border border-line-strong bg-surface-2 ${isToday ? "pointer-events-none opacity-30" : ""}`}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 3.5L10.5 8 6 12.5" /></svg>
        </Link>
      </nav>

      <div className="grid gap-3 md:grid-cols-2">
        <section className="card overflow-hidden">
          {workout ? (
            <>
              <div className="flex items-start justify-between px-4 pb-3 pt-4">
                <div className="flex flex-col gap-1">
                  <span className="lbl !text-accent">Training · {prettyDate(p.date, { weekday: "short" })}</span>
                  <span className="text-[22px] font-bold leading-[26px] tracking-[-0.02em]">{workout.name}</span>
                  <span className="text-[13px] text-muted">{workout.focus} · 1-2 RIR</span>
                </div>
                <span className="m pt-0.5 text-xs text-muted">{workout.exercises.length} ex</span>
              </div>
              <ol>
                {workout.exercises.map((e, i) => (
                  <li key={e.name} className="grid grid-cols-[22px_1fr_auto] items-baseline gap-2.5 border-t border-line px-4 py-[11px]">
                    <span className="m text-xs text-faint">{pad(i + 1)}</span>
                    <span className="text-sm font-medium">{e.name}</span>
                    <span className="m text-right text-[13px]">{e.sets}</span>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <div className="flex flex-col gap-1 p-4">
              <span className="lbl">Rest · {prettyDate(p.date, { weekday: "short" })}</span>
              <span className="text-[22px] font-bold leading-[26px] tracking-[-0.02em]">Rest + recover</span>
              <p className="mt-2 text-sm leading-5 text-muted">
                12k steps outdoors. Good day for zone 2, sauna or fight practice. Take the pre-gym supps with breakfast.
              </p>
            </div>
          )}
        </section>

        <section className="card flex flex-col gap-3 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[17px] font-semibold">Meal plan</span>
            <span className="lbl">
              Day {meals.id} ({meals.type}) · veg
            </span>
          </div>
          <div>
            {meals.meals.map((m) => (
              <div key={m.name} className="grid grid-cols-[86px_1fr] gap-2.5 border-t border-line py-2.5">
                <span className="lbl pt-0.5">{m.name.replace(" (post-gym)", "")}</span>
                <span className="text-sm leading-5">{m.items}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={`relative flex items-center gap-4 overflow-hidden rounded-[18px] border bg-surface p-[18px] ${won ? "border-accent/60" : "border-line"}`}>
        {won && sweepKey > 0 && <span key={sweepKey} className="sweep absolute inset-x-0 top-0 h-0.5 bg-accent" />}
        <ScoreRing score={score} won={won} />
        <div className="flex min-w-0 flex-col gap-2.5">
          <span className="lbl">{isToday ? "Today's score" : `Day ${dayNumber(p.date)} score`}</span>
          {won ? (
            <span key="won" className="rise text-lg font-bold leading-[22px] text-accent">
              Day won. Protect it.
            </span>
          ) : lostAfterWin ? (
            <span key="lost" className="rise text-lg font-bold leading-[22px] text-warn">
              Won, then lost. <span className="m">{WIN - score}</span> points back.
            </span>
          ) : (
            <span key="open" className="rise text-lg font-bold leading-[22px]">
              <span className="m">{WIN - score}</span> points to win the day
            </span>
          )}
          <span className="m text-[13px] text-muted">
            {hDone}/{list.length} habits · {nHit}/4 numbers
          </span>
          <div className="flex flex-col gap-1.5">
            {[
              ["75", hDone / list.length],
              ["25", nHit / 4],
            ].map(([k, v]) => (
              <div key={k as string} className="flex items-center gap-2">
                <span className="m w-[18px] text-[10px] text-muted">{k}</span>
                <div className="h-1 flex-1 overflow-hidden rounded-sm bg-line">
                  <div className="arc h-1 bg-text transition-[width] duration-500" style={{ width: `${(v as number) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card flex flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[17px] font-semibold">Numbers</span>
          <span className="lbl">25% of score</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
          {METRICS.map((m) => {
            const c = checks.find((x) => x.key === m.key);
            const v = metrics[m.key];
            const has = typeof v === "number";
            const over = c?.key === "calories" && has && !c.hit && (v as number) > 0;
            const state = c?.hit ? "hit" : over ? "over" : "idle";
            const box = state === "hit" ? "border-accent bg-accent/[.06]" : state === "over" ? "border-warn/60" : "border-line-strong";
            let sub: React.ReactNode = null;
            if (m.key === "weight" && has && p.firstWeight) {
              const d = +((v as number) - p.firstWeight).toFixed(1);
              sub = <span className="text-muted">{d > 0 ? "+" : d < 0 ? "−" : "±"}{Math.abs(d)} since Day 1</span>;
            } else if (m.key === "water") sub = <span className="text-faint">not scored</span>;
            else if (c && has) {
              const target = Number(c.target.replace(/[^\d.]/g, ""));
              const diff = Math.abs(target - (v as number));
              if (c.key === "calories") sub = c.hit ? <span className="text-accent">{Math.round(diff)} under</span> : <span className="text-warn">{Math.round(diff)} over</span>;
              else sub = c.hit ? <span className="text-accent">hit</span> : <span className="text-warn">{+diff.toFixed(2)}{m.unit === "" ? "" : ` ${m.unit}`} to go</span>;
            }
            return (
              <label key={m.key} className={`flex flex-col gap-1.5 rounded-xl border bg-surface p-3 transition-colors ${box}`}>
                <span className="flex items-center justify-between text-[13px] text-muted">
                  {m.label}
                  {c && (
                    <span className={`m text-[11px] ${state === "hit" ? "text-accent" : state === "over" ? "text-warn" : ""}`}>
                      {state === "hit" ? "✓ " : ""}
                      {c.target}
                    </span>
                  )}
                </span>
                <span className="flex items-baseline gap-1.5">
                  <input
                    type="number"
                    inputMode="decimal"
                    step={m.step}
                    value={v ?? ""}
                    onChange={(e) => setMetric(m.key, e.target.value)}
                    placeholder="—"
                    aria-label={m.label}
                    className={`m w-full min-w-0 bg-transparent text-[22px] font-semibold outline-none placeholder:text-faint ${over ? "text-warn" : ""}`}
                  />
                  <span className={`m text-xs ${over ? "text-warn" : "text-muted"}`}>{m.unit}</span>
                </span>
                <span className="m min-h-4 text-[11px]">{sub}</span>
              </label>
            );
          })}
        </div>
      </section>

      {PHASES.map((ph) => {
        const items = list.filter((h) => h.phase === ph.id);
        const n = items.filter((h) => habits[h.id]).length;
        const all = n === items.length;
        const zero = ph.id === "discipline";
        return (
          <section key={ph.id} className={`overflow-hidden rounded-[18px] border ${zero ? "border-text bg-bg" : all ? "border-accent/60 bg-surface" : "border-line bg-surface"}`}>
            <div className={`flex items-center justify-between px-4 py-3.5 ${all && !zero ? "bg-accent/[.06]" : ""}`}>
              <div>
                <p className={zero ? "text-[13px] font-bold tracking-[0.12em]" : "text-xs font-bold tracking-[0.08em]"}>{ph.label.toUpperCase()}</p>
                <p className="mt-0.5 text-[13px] text-muted">{ph.hint}</p>
              </div>
              {zero ? (
                <span className="m rounded-md bg-text px-2 py-1 text-xs font-bold text-ink">
                  {n}/{items.length} HELD
                </span>
              ) : (
                <span className={`m text-[15px] font-semibold ${all ? "text-accent" : ""}`}>
                  {all ? "✓ " : ""}
                  {n}
                  <span className={all ? "" : "text-muted"}>/{items.length}</span>
                </span>
              )}
            </div>
            <ul>
              {items.map((h) => {
                const on = !!habits[h.id];
                return (
                  <li key={h.id} className="border-t border-line">
                    <button onClick={() => toggle(h.id)} aria-pressed={on} className="hb flex min-h-16 w-full items-center gap-3.5 px-4 py-3.5 text-left">
                      <Check on={on} />
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className={`text-[15px] font-medium transition-colors ${on ? "text-muted line-through decoration-muted" : ""}`}>{h.label}</span>
                          {h.trainingOnly && <span className="m rounded-full border border-line-strong px-1.5 py-px text-[10px] text-accent">TRAIN</span>}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">{h.why}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section className="card flex flex-col gap-3 p-4">
        <span className="text-[17px] font-semibold">Journal</span>
        <textarea
          value={notes}
          onChange={(e) => {
            setTouched(true);
            setNotes(e.target.value);
          }}
          rows={4}
          placeholder="Energy, cravings, what slipped, what to fix tomorrow…"
          className="resize-y rounded-xl border border-line-strong bg-surface-2 px-3.5 py-3 text-[15px] leading-[22px] outline-none focus:border-accent"
        />
      </section>

      <section className="card flex flex-col p-4 pb-2">
        <div className="mb-1 flex items-baseline justify-between">
          <span className="text-[17px] font-semibold">This week</span>
          <span className="lbl">
            Mon {prettyDate(p.weekStart, { day: "numeric", month: "short" })} – Sun {prettyDate(addDays(p.weekStart, 6), { day: "numeric", month: "short" })}
          </span>
        </div>
        {WEEKLY.map((it) => {
          const n = weekly[it.id] ?? 0;
          const met = n >= it.target;
          return (
            <div key={it.id} className="flex items-center gap-3 border-t border-line py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium">{it.label}</p>
                <p className="truncate text-xs text-muted">{it.hint}</p>
              </div>
              <button
                onClick={() => bump(it.id, -1)}
                disabled={n === 0}
                aria-label={`Less ${it.label}`}
                className="ctr grid size-11 place-items-center rounded-xl border border-line-strong text-lg disabled:border-line disabled:text-faint"
              >
                −
              </button>
              <span className={`m w-9 text-center text-[15px] font-semibold ${met ? "text-accent" : n ? "" : "text-muted"}`}>
                {n}/{it.target}
              </span>
              <button onClick={() => bump(it.id, 1)} aria-label={`More ${it.label}`} className="ctr grid size-11 place-items-center rounded-xl border border-line-strong text-lg">
                +
              </button>
            </div>
          );
        })}
      </section>

      <section className="card flex flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[17px] font-semibold">The 112</span>
          <Link href="/progress" className="text-[13px] font-semibold text-accent hover:text-text">
            Open Progress →
          </Link>
        </div>
        <div className="max-w-sm">
          <Heatmap scores={scores} today={p.today} />
        </div>
        <div className="m flex justify-between text-[11px] text-muted">
          <span>
            {s.won} won · {s.lost} lost · {Math.max(0, TOTAL_DAYS - dayNumber(p.today))} to go
          </span>
          <span>Mon → Sun ↓</span>
        </div>
      </section>
    </main>
  );
}
