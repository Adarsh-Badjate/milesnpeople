"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { TOTAL_DAYS, dayNumber, todayIST } from "@/lib/program";

export type SaveState = "idle" | "saving" | "saved" | "offline";
const SaveCtx = createContext<{ state: SaveState; set: (s: SaveState) => void }>({ state: "idle", set: () => {} });
export const useSave = () => useContext(SaveCtx);

const TABS = [
  {
    href: "/",
    label: "Today",
    icon: (
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3" y="3" width="14" height="14" rx="3" />
        <path d="M6.5 10.2l2.4 2.3 4.6-4.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: "/progress",
    label: "Progress",
    icon: (
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        {[3, 8, 13].flatMap((y) => [3, 8, 13].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="4" rx="1" />)).slice(0, 7)}
      </svg>
    ),
  },
  {
    href: "/plan",
    label: "Plan",
    icon: (
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M4 5.5h12M4 10h12M4 14.5h8" />
      </svg>
    ),
  },
];

function SaveBadge({ state }: { state: SaveState }) {
  const [show, setShow] = useState(state);
  useEffect(() => {
    const t = setTimeout(() => setShow(state === "saved" ? "idle" : state), state === "saved" ? 2000 : 0);
    return () => clearTimeout(t);
  }, [state]);
  const visible = state === "saved" || state === "saving" || state === "offline" ? state : show;
  if (visible === "saving")
    return (
      <span className="m flex items-center gap-1.5 text-xs text-muted">
        <i className="pulse size-1.5 rounded-full bg-muted" />
        Saving…
      </span>
    );
  if (visible === "offline")
    return (
      <span className="m flex items-center gap-1.5 text-xs text-warn">
        <i className="size-1.5 rounded-full bg-warn" />
        Offline · will retry
      </span>
    );
  return (
    <span className={`m flex items-center gap-1.5 text-xs text-muted transition-opacity duration-500 ${show === "idle" && state !== "saved" ? "opacity-60" : ""}`}>
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
        <path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Saved
    </span>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [state, set] = useState<SaveState>("idle");
  const [day, setDay] = useState<number | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setDay(Math.max(1, Math.min(TOTAL_DAYS, dayNumber(todayIST())))), 0);
    return () => clearTimeout(t);
  }, []);

  const right =
    path === "/" ? (
      <SaveBadge state={state} />
    ) : path === "/plan" ? (
      <span className="m text-xs text-muted">Reference</span>
    ) : (
      <span className="m text-xs text-muted">{day ? `Day ${day}/${TOTAL_DAYS}` : ""}</span>
    );

  return (
    <SaveCtx.Provider value={{ state, set }}>
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-[52px] max-w-3xl items-center justify-between px-4">
          <Link href="/" className="m text-lg font-bold tracking-[-0.03em]">
            28<span className="text-accent">.</span>03
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {TABS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className={`rounded-lg px-3 py-1.5 text-sm ${path === t.href ? "bg-surface-2 text-text" : "text-muted hover:text-text"}`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          {right}
        </div>
      </header>
      {children}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="mx-auto grid h-16 max-w-3xl grid-cols-3">
          {TABS.map((t) => {
            const on = path === t.href;
            return (
              <Link key={t.href} href={t.href} className={`flex flex-col items-center justify-center gap-1 text-[11px] ${on ? "font-semibold text-text" : "text-muted"}`}>
                {t.icon}
                {t.label}
                <i className={`h-0.5 w-4 rounded-full ${on ? "bg-accent" : "bg-transparent"}`} />
              </Link>
            );
          })}
        </div>
      </nav>
    </SaveCtx.Provider>
  );
}
