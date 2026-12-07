import { DEFAULT_WEIGHT_KG, SLEEP_TARGET, STEPS_TARGET, habitsFor, targetsFor } from "./program";

export type MetricCheck = { key: string; label: string; hit: boolean; target: string };

export function metricChecks(date: string, metrics: Record<string, number | null>, weightKg: number): MetricCheck[] {
  const t = targetsFor(weightKg || DEFAULT_WEIGHT_KG);
  const m = (k: string) => (typeof metrics[k] === "number" ? (metrics[k] as number) : null);
  const cal = m("calories");
  return [
    { key: "protein", label: "Protein", hit: (m("protein") ?? 0) >= t.protein, target: `≥ ${t.protein} g` },
    { key: "calories", label: "Calories", hit: cal !== null && cal > 0 && cal <= t.calories + 50, target: `≤ ${t.calories}` },
    { key: "steps", label: "Steps", hit: (m("steps") ?? 0) >= STEPS_TARGET, target: `≥ ${STEPS_TARGET.toLocaleString("en-IN")}` },
    { key: "sleep", label: "Sleep", hit: (m("sleep") ?? 0) >= SLEEP_TARGET, target: `≥ ${SLEEP_TARGET} h` },
  ];
}

export function scoreDay(date: string, habits: Record<string, boolean>, metrics: Record<string, number | null>, weightKg: number) {
  const hs = habitsFor(date);
  const done = hs.filter((h) => habits[h.id]).length;
  const checks = metricChecks(date, metrics, weightKg);
  const hit = checks.filter((c) => c.hit).length;
  // Habits are 75% of the score, numbers 25%.
  return Math.round((done / hs.length) * 75 + (hit / checks.length) * 25);
}

export const WIN = 80; // a day counts toward the streak at ≥ 80
