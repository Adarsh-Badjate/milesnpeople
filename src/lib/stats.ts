import "server-only";
import { getAllDays, type DayRow } from "./db";
import { DEFAULT_WEIGHT_KG, START, addDays, todayIST } from "./program";
import { WIN } from "./score";

export async function loadStats() {
  const days = await getAllDays();
  const byDate = new Map(days.map((d) => [d.date, d]));
  const today = todayIST();

  // Streak: consecutive won days ending today (or yesterday if today isn't won yet).
  let streak = 0;
  let cursor = (byDate.get(today)?.score ?? 0) >= WIN ? today : addDays(today, -1);
  while (cursor >= START && (byDate.get(cursor)?.score ?? 0) >= WIN) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  // Best streak across the run.
  let best = 0;
  let run = 0;
  for (let d = START; d <= today; d = addDays(d, 1)) {
    run = (byDate.get(d)?.score ?? 0) >= WIN ? run + 1 : 0;
    best = Math.max(best, run);
  }

  const past = [] as DayRow[];
  let missed = 0;
  for (let d = START; d < today; d = addDays(d, 1)) {
    const r = byDate.get(d);
    if (r) past.push(r);
    if (!r || r.score < WIN) missed++;
  }
  const avg = past.length ? Math.round(past.reduce((s, r) => s + r.score, 0) / past.length) : 0;

  const weights = days
    .filter((d) => typeof d.metrics.weight === "number" && (d.metrics.weight as number) > 0)
    .map((d) => ({ date: d.date, kg: d.metrics.weight as number }));
  const currentWeight = weights.at(-1)?.kg ?? DEFAULT_WEIGHT_KG;
  const startWeight = weights[0]?.kg ?? null;

  return { days, byDate, today, streak, best, missed, avg, weights, currentWeight, startWeight, hasWeight: weights.length > 0 };
}
