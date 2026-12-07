"use server";
import { revalidatePath } from "next/cache";
import { getAllDays, getDay, setWeekly, upsertDay } from "@/lib/db";
import { DEFAULT_WEIGHT_KG, HABITS, METRICS, WEEKLY } from "@/lib/program";
import { scoreDay } from "@/lib/score";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

async function latestWeight(before: string, own: number | null) {
  if (own) return own;
  const days = await getAllDays();
  for (let i = days.length - 1; i >= 0; i--) {
    const w = days[i].metrics.weight;
    if (days[i].date <= before && typeof w === "number" && w > 0) return w;
  }
  return DEFAULT_WEIGHT_KG;
}

export async function saveDay(input: {
  date: string;
  habits: Record<string, boolean>;
  metrics: Record<string, number | null>;
  notes: string;
}) {
  if (!DATE.test(input.date)) throw new Error("bad date");
  const habits: Record<string, boolean> = {};
  for (const h of HABITS) if (input.habits[h.id]) habits[h.id] = true;
  const metrics: Record<string, number | null> = {};
  for (const m of METRICS) {
    const v = input.metrics[m.key];
    metrics[m.key] = typeof v === "number" && Number.isFinite(v) ? v : null;
  }
  const weight = await latestWeight(input.date, metrics.weight);
  const score = scoreDay(input.date, habits, metrics, weight);
  await upsertDay({ date: input.date, habits, metrics, notes: input.notes.slice(0, 2000), score });
  revalidatePath("/", "layout");
  return { score };
}

export async function saveWeekly(weekStart: string, counts: Record<string, number>) {
  if (!DATE.test(weekStart)) throw new Error("bad date");
  const clean: Record<string, number> = {};
  for (const w of WEEKLY) clean[w.id] = Math.max(0, Math.min(14, Math.round(counts[w.id] ?? 0)));
  await setWeekly(weekStart, clean);
  revalidatePath("/", "layout");
}

// Morning reckoning: one honest line about a lost day, stamped into that day's journal.
export async function addSlipNote(date: string, line: string) {
  if (!DATE.test(date)) throw new Error("bad date");
  const text = line.trim().slice(0, 200);
  if (!text) return;
  const day = await getDay(date);
  const notes = [`Slipped: ${text}`, day?.notes].filter(Boolean).join("\n");
  await upsertDay({
    date,
    habits: day?.habits ?? {},
    metrics: day?.metrics ?? {},
    notes,
    score: day?.score ?? 0,
  });
  revalidatePath("/", "layout");
}
