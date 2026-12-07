"use client";
import { useState } from "react";
import { MEAL_DAYS, SCHEDULE, WEEKLY, WORKOUTS, nutritionRules } from "@/lib/program";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const SHORT: Record<string, string> = { push: "Upper Push", lower1: "Lower #1", pull: "Upper Pull", lower2: "Lower #2" };

export default function PlanView({ weightKg, todayDow }: { weightKg: number; todayDow: number }) {
  const initial = SCHEDULE[todayDow] ?? "push";
  const [open, setOpen] = useState<string | null>(initial);
  const [meal, setMeal] = useState(0);
  const rules = nutritionRules(weightKg);
  const dayOf = (id: string) => DAYS[Number(Object.keys(SCHEDULE).find((k) => SCHEDULE[+k] === id))];

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-3 px-4 pb-28 pt-5 md:pb-12">
      <h1 className="px-1 text-[28px] font-bold tracking-[-0.02em]">Plan</h1>

      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
        {ORDER.map((d) => {
          const w = SCHEDULE[d];
          const on = w && open === w;
          return (
            <button
              key={d}
              disabled={!w}
              onClick={() => w && setOpen(w)}
              className={`flex min-w-[48px] flex-1 flex-col items-center gap-1 rounded-xl px-1.5 py-2.5 text-center ${
                on ? "border border-accent bg-accent/12" : w ? "border border-line-strong bg-surface" : "border border-dashed border-line-strong"
              } ${d === todayDow ? "ring-1 ring-text/30" : ""}`}
            >
              <span className={`m text-[11px] ${on ? "text-accent" : "text-muted"}`}>{DAYS[d]}</span>
              <span className={`text-[11px] font-semibold leading-tight ${w ? "" : "text-muted"}`}>{w ? SHORT[w] : "Rest"}</span>
            </button>
          );
        })}
      </div>

      {Object.values(WORKOUTS).map((w) => {
        const isOpen = open === w.id;
        return (
          <section key={w.id} className="card overflow-hidden">
            <button onClick={() => setOpen(isOpen ? null : w.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between p-4 text-left">
              <div>
                <p className={`lbl ${isOpen ? "!text-accent" : ""}`}>{dayOf(w.id)}</p>
                <p className="mt-0.5 text-xl font-bold tracking-[-0.01em]">{SHORT[w.id]}</p>
              </div>
              <span className="flex items-center gap-3">
                {!isOpen && <span className="m text-xs text-muted">{w.exercises.length} exercises</span>}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={`text-muted transition-transform ${isOpen ? "rotate-180" : ""}`}>
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </span>
            </button>
            {isOpen && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-t border-line">
                    <th className="lbl px-4 py-2.5 text-left">Exercise</th>
                    <th className="lbl py-2.5 text-left">Sets × reps</th>
                    <th className="lbl whitespace-nowrap px-4 py-2.5 text-right">RIR · rest</th>
                  </tr>
                </thead>
                <tbody>
                  {w.exercises.map((e) => (
                    <tr key={e.name} className="border-t border-line">
                      <td className="px-4 py-3 font-medium">{e.name}</td>
                      <td className="m py-3 pr-2 text-[13px]">{e.sets}</td>
                      <td className="m whitespace-nowrap px-4 py-3 text-right text-[13px] text-muted">
                        {e.rir === "-" ? "—" : e.rir} · {e.rest}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        );
      })}

      <section className="card flex flex-col p-4">
        <span className="mb-1 text-[17px] font-semibold">Nutrition rules</span>
        <ol>
          {rules.map((r, i) => (
            <li key={r} className="grid grid-cols-[32px_1fr] border-t border-line py-3 first:border-t-0">
              <span className="m text-[13px] text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[15px]">{r}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card flex flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[17px] font-semibold">Meal rotation</span>
          <span className="lbl">4 days · pure veg</span>
        </div>
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-bg p-1" role="tablist">
          {MEAL_DAYS.map((d, i) => (
            <button
              key={d.id}
              role="tab"
              aria-selected={meal === i}
              onClick={() => setMeal(i)}
              className={`h-10 rounded-lg text-[13px] font-semibold ${meal === i ? "bg-surface-2 text-text" : "text-muted"}`}
            >
              Day {d.id}
            </button>
          ))}
        </div>
        <p className="lbl">{MEAL_DAYS[meal].type} day</p>
        <div>
          {MEAL_DAYS[meal].meals.map((m) => (
            <div key={m.name} className="grid grid-cols-[96px_1fr] gap-2.5 border-t border-line py-2.5">
              <span className="lbl pt-0.5">{m.name}</span>
              <span className="text-sm leading-5">{m.items}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card flex flex-col gap-3 p-4">
        <span className="text-[17px] font-semibold">Weekly targets</span>
        <div className="grid grid-cols-2 gap-2">
          {WEEKLY.map((w) => (
            <div key={w.id} className="flex items-center justify-between rounded-xl bg-surface-2 px-3 py-3" title={w.hint}>
              <span className="text-[13px]">{w.label}</span>
              <span className="m text-[13px] font-semibold">×{w.target}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="px-1 pt-2">
        <p className="lbl mb-2">Source notes</p>
        <p className="text-xs leading-5 text-muted">
          Habit &ldquo;why&rdquo; lines cite the 900+ Testosterone Accelerator modules (M2-M9, N1-N4). The meal plan keeps Module 9&apos;s structure but is fully vegetarian: no meat, fish or eggs. Protein comes from paneer, greek yogurt, whey and dal. Soy is avoided, per Module 4. Boron is 6 mg (the protocol&apos;s &ldquo;6g&rdquo; is a typo). Vegetarians often run low on B12, so get it tested. This is a personal plan, not medical advice. Check big diet, supplement or training changes with a doctor.
        </p>
      </section>
    </main>
  );
}
