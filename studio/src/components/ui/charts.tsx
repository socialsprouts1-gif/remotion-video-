"use client";
import { useState } from "react";
import { cn } from "@/lib/cn";

/** Circular progress / share-of-limit gauge. `tone` is the fill; the track is a dim step of the same hue. */
export function Ring({ value, size = 96, stroke = 9, tone = "#8b7bff", children, label }: { value: number; size?: number; stroke?: number; tone?: string; children?: React.ReactNode; label: string }) {
  const v = Math.max(0, Math.min(1, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(v * 100)}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone} strokeOpacity={0.16} strokeWidth={stroke} />
        {v > 0 ? <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} className="transition-[stroke-dashoffset] duration-700" /> : null}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export interface DayPoint { day: string; edits: number; exports: number }
const SERIES = [
  { key: "edits", label: "Edits", color: "#8b7bff" },
  { key: "exports", label: "Exports", color: "#17a3c4" },
] as const;

/** Stacked daily columns with hover/focus read-out and a screen-reader table. */
export function ActivityChart({ data, className }: { data: DayPoint[]; className?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const peak = Math.max(...data.map((d) => d.edits + d.exports));
  const max = Math.max(4, Math.ceil(peak / 4) * 4);
  const H = 128;
  const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const h = hover === null ? null : data[hover];
  return (
    <div className={className}>
      <div className="mb-3 flex items-center gap-4 text-xs text-ink-200">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[3px]" style={{ background: s.color }} />{s.label}</span>
        ))}
      </div>
      <div className="flex gap-2" aria-hidden>
        <div className="flex w-5 flex-col justify-between text-right text-[10px] tabular-nums text-ink-300" style={{ height: H }}>
          <span>{max}</span><span>{max / 2}</span><span>0</span>
        </div>
        <div className="relative flex-1">
          {[0, 0.5, 1].map((g) => <div key={g} className="absolute inset-x-0 h-px bg-white/[0.07]" style={{ top: H * g }} />)}
          <div className="relative flex" style={{ height: H }} onMouseLeave={() => setHover(null)}>
            {data.map((d, i) => {
              const parts = SERIES.filter((s) => d[s.key] > 0);
              return (
                <div key={d.day} className="flex h-full flex-1 flex-col-reverse items-center gap-[2px]" onMouseEnter={() => setHover(i)}>
                  {parts.map((s, j) => (
                    <div key={s.key} className={cn("w-3/5 max-w-[24px] transition-opacity", hover !== null && hover !== i && "opacity-40")} style={{ height: (d[s.key] / max) * H - (j ? 2 : 0), background: s.color, borderRadius: j === parts.length - 1 ? "4px 4px 0 0" : 0 }} />
                  ))}
                </div>
              );
            })}
          </div>
          {h !== null && hover !== null ? (
            <div className="pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-lg border border-white/10 bg-ink-750 px-3 py-2 text-xs shadow-xl" style={{ left: `${((hover + 0.5) / data.length) * 100}%`, transform: `translate(${hover > data.length * 0.7 ? "-100%" : hover < data.length * 0.3 ? "0" : "-50%"}, -100%)` }}>
              <div className="mb-1 text-ink-300">{fmt(h.day)}</div>
              {SERIES.map((s) => (
                <div key={s.key} className="flex items-center gap-2"><i className="h-2 w-2 rounded-[2px]" style={{ background: s.color }} /><b className="tabular-nums">{h[s.key]}</b> {s.label.toLowerCase()}</div>
              ))}
            </div>
          ) : null}
          <div className="mt-1.5 flex justify-between text-[10px] text-ink-300"><span>{fmt(data[0].day)}</span><span>Today</span></div>
        </div>
      </div>
      <table className="sr-only">
        <caption>Activity per day</caption>
        <thead><tr><th>Day</th><th>Edits</th><th>Exports</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.day}><td>{fmt(d.day)}</td><td>{d.edits}</td><td>{d.exports}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
