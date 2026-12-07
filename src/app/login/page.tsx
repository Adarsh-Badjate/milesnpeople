"use client";
import { useActionState, useEffect, useState } from "react";
import { login } from "./actions";
import { GOAL, START, diffDays, todayIST } from "@/lib/program";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setToday(todayIST()), 0);
    return () => clearTimeout(t);
  }, []);
  const left = today ? Math.max(0, diffDays(today, GOAL)) : null;
  const week = today ? Math.min(16, Math.max(1, Math.floor(diffDays(START, today) / 7) + 1)) : 1;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[calc(2rem+env(safe-area-inset-top))]">
      <div className="flex items-center justify-between">
        <span className="m text-lg font-bold tracking-[-0.03em]">
          28<span className="text-accent">.</span>03
        </span>
        <span className="m text-xs text-muted">{left !== null ? `${left} days left` : ""}</span>
      </div>

      <form action={action} className="flex flex-1 flex-col justify-center gap-5">
        <div>
          <h1 className="text-[64px] font-extrabold leading-[0.95] tracking-[-0.045em]">Show up.</h1>
          <p className="mt-3 text-[15px] text-muted">Private log. 112 days to 28 March 2027.</p>
        </div>
        <label className="flex flex-col gap-2">
          <span className="lbl">Passcode</span>
          <input
            name="passcode"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            autoFocus
            aria-invalid={!!error}
            className={`m h-[60px] rounded-xl border px-4 text-2xl tracking-[0.4em] outline-none ${
              error ? "border-bad bg-bad/12" : "border-line-strong bg-surface-2 focus:border-accent"
            }`}
          />
        </label>
        {error && (
          <p className="rise -mt-2 flex items-center gap-2 text-sm font-medium text-bad" role="alert">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="8" cy="8" r="6.5" />
              <path d="M8 4.8v3.6M8 10.9v.1" strokeLinecap="round" />
            </svg>
            {error}
          </p>
        )}
        <button disabled={pending} className="press flex h-14 items-center justify-center gap-2 rounded-xl bg-accent text-[17px] font-bold text-ink disabled:bg-surface-2 disabled:text-faint">
          {pending ? "Checking…" : "Enter"}
          {!pending && (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          )}
        </button>
      </form>

      <div>
        <div className="grid grid-cols-16 gap-1" style={{ gridTemplateColumns: "repeat(16, minmax(0,1fr))" }}>
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} className={`h-1.5 rounded-full ${i < week ? "bg-accent" : "bg-surface-2"}`} />
          ))}
        </div>
        <p className="m mt-2 text-xs text-muted">Week {week} of 16</p>
      </div>
    </main>
  );
}
