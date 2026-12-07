import { START, addDays } from "./program";
import { WIN } from "./score";

export type Scores = Record<string, number>;

export function summarize(scores: Scores, today: string) {
  const won = (d: string) => (scores[d] ?? 0) >= WIN;
  let streak = 0;
  let c = won(today) ? today : addDays(today, -1);
  while (c >= START && won(c)) {
    streak++;
    c = addDays(c, -1);
  }
  let best = 0, run = 0, wonCount = 0, lost = 0, sum = 0, n = 0;
  const lostDays: string[] = [];
  for (let d = START; d <= today; d = addDays(d, 1)) {
    if (won(d)) wonCount++;
    run = won(d) ? run + 1 : 0;
    best = Math.max(best, run);
    if (d < today) {
      if (scores[d] !== undefined) { sum += scores[d]; n++; }
      if (!won(d)) { lost++; lostDays.push(d); }
    }
  }
  // Today counts toward the average once it exists.
  if (scores[today] !== undefined) { sum += scores[today]; n++; }
  return { streak, best, won: wonCount, lost, lostDays, avg: n ? Math.round(sum / n) : 0 };
}
