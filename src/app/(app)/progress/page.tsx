export const dynamic = "force-dynamic";
import ProgressView from "@/components/ProgressView";
import { loadStats } from "@/lib/stats";
import { HABITS, START, addDays, habitsFor } from "@/lib/program";

export default async function Progress() {
  const s = await loadStats();
  const scores: Record<string, number> = {};
  for (const d of s.days) scores[d.date] = d.score;

  // Hit rates over completed days only (today is still in play).
  const rates = HABITS.map((h) => {
    let eligible = 0;
    let hit = 0;
    for (let d = START; d < s.today; d = addDays(d, 1)) {
      if (!habitsFor(d).some((x) => x.id === h.id)) continue;
      eligible++;
      if (s.byDate.get(d)?.habits[h.id]) hit++;
    }
    return { id: h.id, label: h.label, hit, eligible };
  });

  return <ProgressView today={s.today} scores={scores} weights={s.weights} rates={rates} />;
}
