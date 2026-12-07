import "server-only";
import { neon } from "@neondatabase/serverless";

export type DayRow = {
  date: string;
  habits: Record<string, boolean>;
  metrics: Record<string, number | null>;
  notes: string;
  score: number;
};

let ready: Promise<unknown> | null = null;

function client() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

export async function sql() {
  const q = client();
  if (!ready) {
    ready = (async () => {
      await q`CREATE TABLE IF NOT EXISTS days (
        date date PRIMARY KEY,
        habits jsonb NOT NULL DEFAULT '{}',
        metrics jsonb NOT NULL DEFAULT '{}',
        notes text NOT NULL DEFAULT '',
        score int NOT NULL DEFAULT 0,
        updated_at timestamptz NOT NULL DEFAULT now()
      )`;
      await q`CREATE TABLE IF NOT EXISTS weekly (
        week_start date PRIMARY KEY,
        counts jsonb NOT NULL DEFAULT '{}'
      )`;
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  await ready;
  return q;
}

function row(r: Record<string, unknown>): DayRow {
  return {
    date: String(r.d),
    habits: (r.habits as DayRow["habits"]) ?? {},
    metrics: (r.metrics as DayRow["metrics"]) ?? {},
    notes: (r.notes as string) ?? "",
    score: Number(r.score ?? 0),
  };
}

export async function getDay(date: string): Promise<DayRow | null> {
  const q = await sql();
  const rows = await q`SELECT to_char(date,'YYYY-MM-DD') d, habits, metrics, notes, score FROM days WHERE date = ${date}`;
  return rows[0] ? row(rows[0]) : null;
}

export async function getAllDays(): Promise<DayRow[]> {
  const q = await sql();
  const rows = await q`SELECT to_char(date,'YYYY-MM-DD') d, habits, metrics, notes, score FROM days ORDER BY date`;
  return rows.map(row);
}

export async function upsertDay(d: DayRow) {
  const q = await sql();
  await q`INSERT INTO days (date, habits, metrics, notes, score, updated_at)
    VALUES (${d.date}, ${JSON.stringify(d.habits)}::jsonb, ${JSON.stringify(d.metrics)}::jsonb, ${d.notes}, ${d.score}, now())
    ON CONFLICT (date) DO UPDATE SET habits = EXCLUDED.habits, metrics = EXCLUDED.metrics,
      notes = EXCLUDED.notes, score = EXCLUDED.score, updated_at = now()`;
}

export async function getWeekly(weekStart: string): Promise<Record<string, number>> {
  const q = await sql();
  const rows = await q`SELECT counts FROM weekly WHERE week_start = ${weekStart}`;
  return (rows[0]?.counts as Record<string, number>) ?? {};
}

export async function setWeekly(weekStart: string, counts: Record<string, number>) {
  const q = await sql();
  await q`INSERT INTO weekly (week_start, counts) VALUES (${weekStart}, ${JSON.stringify(counts)}::jsonb)
    ON CONFLICT (week_start) DO UPDATE SET counts = EXCLUDED.counts`;
}
