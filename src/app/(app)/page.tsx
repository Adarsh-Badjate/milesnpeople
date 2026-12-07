export const dynamic = "force-dynamic";
import Today from "@/components/Today";
import { getWeekly } from "@/lib/db";
import { loadStats } from "@/lib/stats";
import { DEFAULT_WEIGHT_KG, START, addDays, weekStart } from "@/lib/program";

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const s = await loadStats();
  const raw = typeof sp.d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.d) ? sp.d : s.today;
  const date = raw > s.today ? s.today : raw < START ? START : raw;
  const row = s.byDate.get(date);
  const ws = weekStart(date);
  const weekly = await getWeekly(ws);

  const scores: Record<string, number> = {};
  for (const d of s.days) scores[d.date] = d.score;

  // Weight for targets: latest logged on/before the viewed day.
  const prior = s.weights.filter((x) => x.date <= date);
  const weightKg = prior.at(-1)?.kg ?? s.weights[0]?.kg ?? DEFAULT_WEIGHT_KG;

  const yd = addDays(s.today, -1);
  const yrow = s.byDate.get(yd);

  return (
    <Today
      key={date}
      today={s.today}
      date={date}
      logged={!!row}
      initial={{ habits: row?.habits ?? {}, metrics: row?.metrics ?? {}, notes: row?.notes ?? "" }}
      scores={scores}
      weightKg={weightKg}
      firstWeight={s.weights[0]?.kg ?? null}
      weekStart={ws}
      weekly={weekly}
      yesterday={yd >= START ? { date: yd, score: yrow?.score ?? null, habits: yrow?.habits ?? {}, notes: yrow?.notes ?? "" } : null}
    />
  );
}
