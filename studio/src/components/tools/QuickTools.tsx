"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, AudioLines, CheckCircle2, Clapperboard, Crop, Download, FileMusic, Gauge, ImagePlay, Minimize2, RotateCcw, Scissors, Sparkles, VolumeX, X, type LucideIcon } from "lucide-react";
import { api, formatBytes, formatDuration } from "@/lib/api";
import { cn } from "@/lib/cn";
import { TOOLS, type ToolSpec } from "@/lib/tools";
import { Button } from "@/components/ui";
import { Ring } from "@/components/ui/charts";
import { Dropzone } from "@/components/ui/Dropzone";
import { toast } from "@/components/ui/toast";
import { AssetTile } from "@/components/assets/AssetTile";
import { createProjectFromAsset } from "@/components/assets/AssetsLibrary";
import { useAssets, type Asset } from "@/components/editor/assets-store";
import { EngineOff } from "@/components/shell/useStatus";
import { useJobPolling, type AiJob } from "@/components/ai/useProviders";

const ICONS: Record<string, LucideIcon> = { silence: VolumeX, resize: Crop, audio: AudioLines, trim: Scissors, compress: Minimize2, speed: Gauge, mp3: FileMusic, gif: ImagePlay };

export function QuickTools() {
  const params = useSearchParams();
  const router = useRouter();
  const tool = TOOLS.find((t) => t.id === params.get("tool"));
  if (tool) return <ToolRunner key={tool.id} tool={tool} initial={params.get("asset")} />;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {TOOLS.map((t) => {
        const Icon = ICONS[t.id];
        return (
          <button key={t.id} type="button" onClick={() => router.push(`/tools?tool=${t.id}`)} className="group flex flex-col items-center gap-3 rounded-2xl border border-white/[0.07] bg-ink-900 px-3 py-8 text-center transition hover:-translate-y-0.5 hover:border-white/25">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl transition group-hover:scale-105" style={{ background: `${t.tone}22`, color: t.tone }}><Icon className="h-8 w-8" /></span>
            <span><span className="block text-base font-semibold">{t.name}</span><span className="text-xs text-ink-300">{t.hint}</span></span>
          </button>
        );
      })}
    </div>
  );
}

function ToolRunner({ tool, initial }: { tool: ToolSpec; initial: string | null }) {
  const router = useRouter();
  const { assets, loaded, load } = useAssets();
  const [id, setId] = useState<string | null>(initial);
  const [opts, setOpts] = useState<Record<string, string>>(Object.fromEntries(tool.options.map((o) => [o.key, o.default])));
  const [range, setRange] = useState<[number, number] | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const Icon = ICONS[tool.id];
  useEffect(() => {
    if (!loaded) void load().catch((e) => toast.error((e as Error).message));
  }, [loaded, load]);

  const jobs = useJobPolling(jobId ? [jobId] : [], (j) => {
    if (j.status === "SUCCEEDED") void load();
  });
  const job = jobId ? jobs[jobId] : undefined;
  const items = assets.filter((a) => a.kind === "VIDEO" || (tool.input === "MEDIA" && a.kind === "AUDIO"));
  const asset = items.find((a) => a.id === id);
  const dur = asset?.durationSec ?? 0;
  const [from, to] = range ?? [0, dur];

  async function run() {
    setBusy(true);
    try {
      const r = await api<{ job: AiJob }>("/api/tools", { method: "POST", body: { tool: tool.id, assetId: id, options: opts, ...(tool.trim && range ? { start: from, end: to } : {}) } });
      setJobId(r.job.id);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const pick = (x: string | null) => { setId(x); setRange(null); setJobId(null); };

  return (
    <div className="mx-auto max-w-4xl">
      <EngineOff />
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" className="px-2" aria-label="All tools" onClick={() => router.push("/tools")}><ArrowLeft className="h-5 w-5" /></Button>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: `${tool.tone}22`, color: tool.tone }}><Icon className="h-6 w-6" /></span>
        <h1 className="font-display text-2xl font-bold">{tool.name}</h1>
      </div>

      {jobId ? (
        <ToolResult job={job} tone={tool.tone} onAgain={() => setJobId(null)} onCancel={() => { void api(`/api/ai/jobs/${jobId}/cancel`, { method: "POST" }).catch(() => undefined); setJobId(null); }} />
      ) : !asset ? (
        <>
          <Dropzone accept={tool.input === "MEDIA" ? "video/*,audio/*" : "video/*"} multiple={false} title={tool.input === "MEDIA" ? "Drop a video or audio" : "Drop a video"} onUploaded={(a) => pick(a[0].id)} />
          {items.length ? <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">{items.map((a) => <AssetTile key={a.id} a={a} selected={false} onClick={() => pick(a.id)} />)}</div> : null}
        </>
      ) : (
        <div className="grid gap-5 md:grid-cols-[1fr_300px]">
          <div className="space-y-4">
            <Media a={asset} at={tool.trim ? from : undefined} />
            {tool.trim && dur ? <TrimBar dur={dur} from={from} to={to} onChange={(a, b) => setRange([a, b])} max={tool.id === "gif" ? 8 : undefined} /> : null}
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-ink-200"><span className="truncate">{asset.name}</span><button type="button" className="ml-auto shrink-0 rounded-md p-1 hover:bg-white/10" aria-label="Choose another file" onClick={() => pick(null)}><X className="h-4 w-4" /></button></div>
            {tool.options.map((o) => (
              <div key={o.key}>
                <div className="mb-2 text-xs text-ink-200">{o.label}</div>
                <div className="grid grid-cols-3 gap-2">
                  {o.choices.map((c) => <button key={c.value} type="button" aria-pressed={opts[o.key] === c.value} onClick={() => setOpts({ ...opts, [o.key]: c.value })} className={cn("rounded-xl border px-1 py-2.5 text-xs font-semibold transition", opts[o.key] === c.value ? "border-accent bg-accent/15" : "border-white/[0.08] text-ink-200 hover:border-white/25")}>{c.label}</button>)}
                </div>
              </div>
            ))}
            <Button variant="primary" size="xl" className="w-full" loading={busy} icon={<Icon className="h-5 w-5" />} onClick={run}>{tool.name}</Button>
            <p className="text-center text-xs text-ink-300">Free · your original stays safe</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Media({ a, at }: { a: Pick<Asset, "kind" | "src" | "poster">; at?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (ref.current && at !== undefined) ref.current.currentTime = at;
  }, [at]);
  if (a.kind === "AUDIO") return <div className="panel p-6"><audio src={a.src} controls className="w-full" /></div>;
  if (a.kind === "IMAGE")
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={a.src} alt="Result" className="mx-auto max-h-[55vh] rounded-2xl" />;
  return <video ref={ref} src={a.src} poster={a.poster ?? undefined} controls playsInline className="mx-auto max-h-[55vh] w-full rounded-2xl bg-black" />;
}

function TrimBar({ dur, from, to, onChange, max }: { dur: number; from: number; to: number; onChange: (a: number, b: number) => void; max?: number }) {
  const len = max ? Math.min(max, to - from) : to - from;
  const range = "pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-10 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-ew-resize [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-md [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-10 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-md [&::-moz-range-thumb]:bg-white";
  return (
    <div className="panel p-4">
      <div className="relative h-10 rounded-lg bg-white/[0.06]">
        <div className="absolute inset-y-0 rounded-md bg-accent/40" style={{ left: `${(from / dur) * 100}%`, width: `${((to - from) / dur) * 100}%` }} />
        <input aria-label="Start" type="range" min={0} max={dur} step={0.1} value={from} className={range} onChange={(e) => onChange(Math.min(Number(e.target.value), to - 0.2), to)} />
        <input aria-label="End" type="range" min={0} max={dur} step={0.1} value={to} className={range} onChange={(e) => onChange(from, Math.max(Number(e.target.value), from + 0.2))} />
      </div>
      <div className="mt-2 flex justify-between text-xs tabular-nums text-ink-200"><span>{formatDuration(from)}</span><b>{len.toFixed(1)}s</b><span>{formatDuration(to)}</span></div>
    </div>
  );
}

function ToolResult({ job, tone, onAgain, onCancel }: { job: AiJob | undefined; tone: string; onAgain: () => void; onCancel: () => void }) {
  const router = useRouter();
  const out = (job?.output ?? {}) as { stage?: string; note?: string | null; before?: number; assets?: Asset[] };
  const a = out.assets?.[0];
  if (job?.status === "FAILED")
    return (
      <div className="panel flex flex-col items-center gap-3 p-10 text-center">
        <X className="h-10 w-10 text-rose-300" />
        <p className="max-w-md text-sm">{job.error}</p>
        <Button icon={<RotateCcw className="h-4 w-4" />} onClick={onAgain}>Back</Button>
      </div>
    );
  if (job?.status === "SUCCEEDED" && a)
    return (
      <div className="grid gap-5 md:grid-cols-[1fr_300px]">
        <Media a={a} />
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-lg font-semibold"><CheckCircle2 className="h-6 w-6 text-emerald-300" /> Done</div>
          {out.note ? <div className="rounded-xl bg-emerald-400/10 px-3 py-2 text-sm text-emerald-200">{out.note}</div> : null}
          <div className="text-xs text-ink-200">{out.before ? `${formatBytes(out.before)} → ` : ""}{formatBytes(a.sizeBytes)}{a.durationSec ? ` · ${formatDuration(a.durationSec)}` : ""}</div>
          <a href={`${a.src}?download=1`} className="flex h-14 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-white shadow-glow hover:bg-accent-soft"><Download className="h-5 w-5" /> Download</a>
          {a.kind === "VIDEO" ? <Button size="lg" className="w-full" icon={<Sparkles className="h-4 w-4" />} onClick={() => router.push(`/auto-edit?assets=${a.id}`)}>AI edit this</Button> : null}
          {a.kind !== "IMAGE" ? <Button size="lg" className="w-full" icon={<Clapperboard className="h-4 w-4" />} onClick={async () => { try { router.push(`/editor/${await createProjectFromAsset(a)}`); } catch (e) { toast.error((e as Error).message); } }}>Open in editor</Button> : null}
          <Button variant="ghost" className="w-full" icon={<RotateCcw className="h-4 w-4" />} onClick={onAgain}>Again</Button>
        </div>
      </div>
    );
  return (
    <div className="flex flex-col items-center gap-5 py-14" aria-live="polite">
      <Ring value={job?.progress ?? 0} size={168} stroke={12} tone={tone} label="Progress"><b className="text-4xl tabular-nums">{Math.round((job?.progress ?? 0) * 100)}%</b></Ring>
      <span className="text-sm text-ink-200">{out.stage ?? "Starting"}</span>
      <Button variant="ghost" icon={<X className="h-4 w-4" />} onClick={onCancel}>Stop</Button>
    </div>
  );
}
