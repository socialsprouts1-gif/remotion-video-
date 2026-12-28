"use client";
import { useEffect } from "react";
import { create } from "zustand";
import { Bot, Captions, Cpu } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";

export interface AppStatus { engine: boolean; lastSeen: string | null; ai: boolean; captions: boolean; admin: boolean }
const useStore = create<{ s: AppStatus | null; load(): void }>((set) => ({
  s: null,
  load: () => void api<AppStatus>("/api/status").then((s) => set({ s }), () => undefined),
}));

/** Live status, refreshed every minute while the tab is visible. */
export function useStatus() {
  const { s, load } = useStore();
  useEffect(() => {
    if (!useStore.getState().s) load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 60_000);
    return () => clearInterval(t);
  }, [load]);
  return s;
}

export function StatusLights({ className }: { className?: string }) {
  const s = useStatus();
  if (!s) return null;
  const items = [
    { icon: Cpu, name: "Engine", on: s.engine, off: "Render engine is off: edits and exports wait until it starts" },
    { icon: Bot, name: "AI", on: s.ai, off: "Claude isn't connected: edits use basic cuts" },
    { icon: Captions, name: "Captions", on: s.captions, off: "Auto captions need an ElevenLabs key" },
  ];
  return (
    <div className={cn("flex gap-1.5", className)}>
      {items.map((i) => (
        <span key={i.name} title={i.on ? `${i.name}: on` : i.off} className="flex flex-1 flex-col items-center gap-1 rounded-lg bg-white/[0.03] py-2 text-[10px] text-ink-300">
          <span className="relative">
            <i.icon className="h-4 w-4" />
            <i className={cn("absolute -right-1.5 -top-1 h-2 w-2 rounded-full ring-2 ring-ink-850", i.on ? "bg-emerald-400" : "bg-amber-400")} />
          </span>
          {i.name} {i.on ? "on" : "off"}
        </span>
      ))}
    </div>
  );
}

/** Shown where work would otherwise silently wait. */
export function EngineOff() {
  const s = useStatus();
  if (!s || s.engine) return null;
  return (
    <div className="mb-5 flex items-center gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-3 text-sm">
      <Cpu className="h-5 w-5 shrink-0 text-amber-300" />
      <div>
        <b>Render engine is off.</b> <span className="text-ink-200">Your work is saved and starts when it&apos;s back.</span>
        {s.admin ? <div className="mt-0.5 text-xs text-ink-300">Railway → your service → Deployments: it should say “Active”. Upload and the editor work without it.</div> : null}
      </div>
    </div>
  );
}
