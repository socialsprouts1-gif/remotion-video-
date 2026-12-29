"use client";
import { Check, Film, Music } from "lucide-react";
import { formatDuration } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Asset } from "@/components/editor/assets-store";

export function AssetTile({ a, selected, onClick, badge, className }: { a: Asset; selected: boolean; onClick: () => void; badge?: string; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} title={a.name} className={cn("relative overflow-hidden rounded-xl border bg-ink-850 text-left transition", selected ? "border-accent ring-2 ring-accent/50" : "border-white/[0.08] hover:border-white/25", className)}>
      <div className="flex h-24 items-center justify-center bg-black/40">
        {a.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.poster} alt="" className="h-full w-full object-cover" />
        ) : a.kind === "AUDIO" ? <Music className="h-6 w-6 text-emerald-300/80" /> : <Film className="h-6 w-6 text-ink-300" />}
      </div>
      <div className="truncate px-2 py-1.5 text-[11px] text-ink-200">{a.name}</div>
      {a.durationSec ? <span className="absolute right-1.5 top-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] tabular-nums">{formatDuration(a.durationSec)}</span> : null}
      {selected ? <span className="absolute left-1.5 top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1 text-xs font-bold">{badge ?? <Check className="h-3.5 w-3.5" />}</span> : null}
    </button>
  );
}
