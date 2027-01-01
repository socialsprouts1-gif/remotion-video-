"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowRight, BookmarkPlus, Briefcase, Camera, Captions, Check, ChevronDown, Clapperboard, Clock, Eye, Film, Flame, Gem, Heart, Layers, Mic, Music, RotateCcw, ShoppingBag, SlidersHorizontal, Sparkles, Star, Trash2, X, Zap, type LucideIcon,
} from "lucide-react";
import { api, formatDuration } from "@/lib/api";
import { BUILTIN_STYLES, type StyleProfile } from "@/lib/ai/edit-styles";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui";
import { Ring } from "@/components/ui/charts";
import { Dropzone } from "@/components/ui/Dropzone";
import { toast } from "@/components/ui/toast";
import { AssetTile } from "@/components/assets/AssetTile";
import { useAssets, type Asset } from "@/components/editor/assets-store";
import { OneClickExport, ResultPlayer, useProjectDoc } from "@/components/projects/ResultPlayer";
import { EngineOff, useStatus } from "@/components/shell/useStatus";
import { useJobPolling, type AiJob } from "./useProviders";

interface CustomStyle { id: string; name: string; description: string; profile: StyleProfile }
interface AutoOutput { stage?: string; projectId?: string; summary?: string; engine?: string; notes?: string[]; styleProfile?: StyleProfile | null }
type Aspect = "9:16" | "16:9" | "1:1" | "4:5";

const ICONS: Record<string, LucideIcon> = { cinematic: Clapperboard, reels: Zap, vlog: Camera, podcast: Mic, "product-ad": ShoppingBag, emotional: Heart, corporate: Briefcase, hype: Flame };
const IDEAS = [
  { icon: Zap, label: "Strong hook", text: "Open with the strongest line in the first second." },
  { icon: Layers, label: "Motion titles", text: "Add premium animated titles for each key point." },
  { icon: Eye, label: "Zoom on key words", text: "Punch in on the most important words." },
  { icon: Sparkles, label: "End with a CTA", text: "Finish with a clear call to action title." },
  { icon: Gem, label: "Premium & clean", text: "Keep it elegant and minimal, like a premium brand film." },
];
const STAGES: { at: number; icon: LucideIcon; label: string }[] = [
  { at: 0, icon: Eye, label: "Watch" },
  { at: 0.42, icon: Music, label: "Listen" },
  { at: 0.55, icon: Sparkles, label: "Plan" },
  { at: 0.9, icon: Layers, label: "Build" },
];

/** Approximates a style's colour grade on the user's own frame. */
const gradeFilter = (g: StyleProfile["grade"]) => `contrast(${g.contrast ?? 1}) saturate(${g.saturation ?? 1}) brightness(${g.brightness ?? 1}) sepia(${Math.max(0, g.temperature ?? 0) * 0.9})`;

function StyleCard({ s, icon: Icon, poster, selected, onClick, onDelete }: { s: StyleProfile; icon: LucideIcon; poster: string | null; selected: boolean; onClick: () => void; onDelete?: () => void }) {
  const accent = s.textStyle.accent ?? "#8b7bff";
  const cuts = Math.max(2, Math.min(14, Math.round(12 / s.avgShotSec)));
  return (
    <div className="relative">
      <button type="button" onClick={onClick} aria-pressed={selected} title={s.description} className={cn("group w-full overflow-hidden rounded-2xl border text-left transition", selected ? "border-accent ring-2 ring-accent/50" : "border-white/[0.08] hover:border-white/25")}>
        <div className="relative h-28 overflow-hidden" style={{ background: `radial-gradient(120% 120% at 20% 0%, ${accent}66, #0b0d12 70%)` }}>
          {poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" style={{ filter: gradeFilter(s.grade) }} />
          ) : null}
          {s.grade.vignette ? <div className="absolute inset-0" style={{ boxShadow: `inset 0 0 60px rgba(0,0,0,${s.grade.vignette * 2})` }} /> : null}
          {s.letterbox ? <><div className="absolute inset-x-0 top-0 h-[11%] bg-black" /><div className="absolute inset-x-0 bottom-0 h-[11%] bg-black" /></> : null}
          <span className="absolute left-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-black/60 backdrop-blur"><Icon className="h-5 w-5" style={{ color: accent }} /></span>
          {selected ? <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-accent"><Check className="h-4 w-4" /></span> : null}
        </div>
        <div className="bg-ink-850 px-3 py-2.5">
          <div className="truncate text-sm font-semibold">{s.name}</div>
          <div className="mt-2 flex h-1.5 gap-[2px]" title={`About ${s.avgShotSec}s per shot`}>
            {Array.from({ length: cuts }, (_, i) => <i key={i} className="flex-1 rounded-full" style={{ background: accent, opacity: 0.85 }} />)}
          </div>
        </div>
      </button>
      {onDelete ? <button type="button" aria-label={`Delete ${s.name}`} onClick={onDelete} className="absolute bottom-3 right-2 rounded-md p-1 text-ink-300 hover:text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button> : null}
    </div>
  );
}

function Stepper({ step, max, go }: { step: number; max: number; go: (n: number) => void }) {
  const steps = [{ icon: Film, label: "Video" }, { icon: Sparkles, label: "Style" }, { icon: SlidersHorizontal, label: "Finish" }];
  return (
    <ol className="mx-auto mb-8 flex max-w-md items-center">
      {steps.map((s, i) => (
        <li key={s.label} className={cn("flex items-center", i && "flex-1")}>
          {i ? <span className={cn("mx-2 mb-5 h-0.5 flex-1 rounded-full transition", i <= step ? "bg-accent" : "bg-white/10")} /> : null}
          <button type="button" disabled={i > max} onClick={() => go(i)} aria-current={i === step ? "step" : undefined} className="flex flex-col items-center gap-1.5 disabled:cursor-not-allowed">
            <span className={cn("flex h-11 w-11 items-center justify-center rounded-full border transition", i === step ? "border-accent bg-accent text-white shadow-glow" : i < step ? "border-accent/50 bg-accent/15 text-accent-soft" : "border-white/10 text-ink-300")}>{i < step ? <Check className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}</span>
            <span className={cn("text-xs", i === step ? "font-semibold text-white" : "text-ink-300")}>{s.label}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

const SHAPES: { v: Aspect; w: number; h: number; label: string }[] = [
  { v: "9:16", w: 18, h: 32, label: "Reel" },
  { v: "4:5", w: 24, h: 30, label: "Post" },
  { v: "1:1", w: 27, h: 27, label: "Square" },
  { v: "16:9", w: 36, h: 20, label: "YouTube" },
];

export function AutoEditStudio() {
  const router = useRouter();
  const params = useSearchParams();
  const { assets, loaded, load } = useAssets();
  const [step, setStep] = useState(params.get("assets") ? 1 : 0);
  const [videos, setVideos] = useState<string[]>(() => params.get("assets")?.split(",").filter(Boolean) ?? []);
  const [styleId, setStyleId] = useState("reels");
  const [custom, setCustom] = useState<CustomStyle[]>([]);
  const [prompt, setPrompt] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [music, setMusic] = useState<string | null>(null);
  const [aspect, setAspect] = useState<Aspect>("9:16");
  const [duration, setDuration] = useState("full");
  const [captions, setCaptions] = useState(true);
  const [language, setLanguage] = useState<"" | "hi" | "en">("");
  const [more, setMore] = useState(false);
  const jobId = params.get("job");
  const [busy, setBusy] = useState(false);

  const loadStyles = () => api<{ styles: CustomStyle[] }>("/api/styles").then((r) => setCustom(r.styles), () => undefined);
  useEffect(() => {
    if (!loaded) void load().catch((e) => toast.error((e as Error).message));
    void loadStyles();
  }, [loaded, load]);

  const jobs = useJobPolling(jobId ? [jobId] : [], (j) => {
    if (j.status === "FAILED") toast.error(j.error ?? "Edit failed");
  });
  const job: AiJob | undefined = jobId ? jobs[jobId] : undefined;

  const vids = useMemo(() => assets.filter((a) => a.kind === "VIDEO"), [assets]);
  const chosen = videos.map((id) => assets.find((a) => a.id === id)).filter((a): a is Asset => !!a);
  const total = chosen.reduce((s, a) => s + (a.durationSec ?? 0), 0);
  // the video's own length is the default; only shorter lengths are offered
  const lengths = ["full", ...["15", "30", "60", "90"].filter((d) => Number(d) < total - 1), "auto"];
  const length = lengths.includes(duration) ? duration : "full";
  const poster = chosen.find((a) => a.poster)?.poster ?? null;
  const styles = [...BUILTIN_STYLES.map((s) => ({ id: s.id, s: s as StyleProfile, icon: ICONS[s.id] ?? Star, custom: null as string | null })), ...custom.map((c) => ({ id: `custom:${c.id}`, s: { ...c.profile, name: c.name }, icon: Star, custom: c.id }))];
  const style = styles.find((s) => s.id === styleId) ?? styles[0];

  const toggle = (id: string) => setVideos((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

  async function start() {
    setBusy(true);
    try {
      const r = await api<{ job: AiJob }>("/api/ai/auto-edit", {
        method: "POST",
        body: { assetIds: videos, styleId, prompt, referenceAssetId: reference, musicAssetId: music, aspect, targetDurationSec: length === "auto" ? null : length === "full" ? total || null : Number(length), captions, language },
      });
      router.replace(`/auto-edit?job=${r.job.id}`); // keeps the progress screen across refreshes
      router.refresh(); // credits in the sidebar
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (jobId)
    return (
      <EditProgress
        job={job}
        onAgain={() => {
          const i = job?.input as { assetIds?: string[]; prompt?: string } | undefined;
          if (i?.assetIds) setVideos(i.assetIds);
          if (i?.prompt) setPrompt(i.prompt);
          setStep(1);
          router.replace("/auto-edit");
        }}
        onStyleSaved={loadStyles}
      />
    );

  return (
    <div className="mx-auto max-w-5xl pb-24">
      <EngineOff />
      <Stepper step={step} max={videos.length ? 2 : 0} go={setStep} />

      {step === 0 ? (
        <section>
          <Dropzone title={vids.length ? "Add a video" : "Drop your video"} onUploaded={(a) => setVideos((v) => [...v, ...a.filter((x) => x.kind === "VIDEO").map((x) => x.id)])} />
          {vids.length ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {vids.map((a) => <AssetTile key={a.id} a={a} selected={videos.includes(a.id)} badge={String(videos.indexOf(a.id) + 1)} onClick={() => toggle(a.id)} />)}
            </div>
          ) : null}
        </section>
      ) : null}

      {step === 1 ? (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {styles.map((s) => (
            <StyleCard key={s.id} s={s.s} icon={s.icon} poster={poster} selected={styleId === s.id} onClick={() => setStyleId(s.id)}
              onDelete={s.custom ? async () => { if (confirm(`Delete “${s.s.name}”?`)) { await api(`/api/styles/${s.custom}`, { method: "DELETE" }); setStyleId("reels"); void loadStyles(); } } : undefined} />
          ))}
        </section>
      ) : null}

      {step === 2 ? (
        <section className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel p-5">
              <div className="mb-4 text-sm font-semibold">Shape</div>
              <div className="grid grid-cols-4 gap-2">
                {SHAPES.map((s) => (
                  <button key={s.v} type="button" aria-pressed={aspect === s.v} onClick={() => setAspect(s.v)} className={cn("flex flex-col items-center gap-2 rounded-xl border py-3 transition", aspect === s.v ? "border-accent bg-accent/10" : "border-white/[0.07] hover:border-white/25")}>
                    <span className="flex h-9 items-center"><i className={cn("block rounded-[5px] border-2", aspect === s.v ? "border-accent-soft bg-accent/30" : "border-ink-300")} style={{ width: s.w, height: s.h }} /></span>
                    <span className="text-xs">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="panel p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold"><Clock className="h-4 w-4 text-accent-soft" /> Length</div>
              <div className="flex gap-2">
                {lengths.map((d) => (
                  <button key={d} type="button" aria-pressed={length === d} onClick={() => setDuration(d)} title={d === "full" ? "Keep the whole video" : d === "auto" ? "AI picks the best length" : `Shorten to ${d} seconds`} className={cn("flex-1 whitespace-nowrap rounded-xl border py-3 text-sm font-semibold tabular-nums transition", length === d ? "border-accent bg-accent/10" : "border-white/[0.07] text-ink-200 hover:border-white/25")}>{d === "full" ? (total ? `Full ${formatDuration(total)}` : "Full") : d === "auto" ? "AI picks" : `${d}s`}</button>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/[0.07] px-3 py-2.5 text-sm">
                <Captions className="h-4 w-4 text-accent-soft" /> Captions
                {captions ? (
                  <span role="group" aria-label="Spoken language" className="ml-auto flex rounded-lg bg-white/[0.05] p-0.5 text-xs">
                    {([["", "Auto"], ["hi", "Hindi"], ["en", "English"]] as const).map(([v, l]) => (
                      <button key={v} type="button" aria-pressed={language === v} onClick={() => setLanguage(v)} className={cn("rounded-md px-2 py-1 transition", language === v ? "bg-accent/25 text-white" : "text-ink-300 hover:text-white")}>{l}</button>
                    ))}
                  </span>
                ) : null}
                <button type="button" role="switch" aria-label="Captions" aria-checked={captions} onClick={() => setCaptions((c) => !c)} className={cn("flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition", !captions && "ml-auto", captions ? "justify-end bg-accent" : "bg-white/15")}><i className="h-4 w-4 rounded-full bg-white" /></button>
              </div>
            </div>
          </div>

          <div className="panel p-5">
            <textarea aria-label="Tell the AI what you want" className="field min-h-[96px] text-base" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Tell the AI what you want (optional)" />
            <div className="mt-3 flex flex-wrap gap-2">
              {IDEAS.map((i) => {
                const on = prompt.includes(i.text);
                return (
                  <button key={i.label} type="button" aria-pressed={on} onClick={() => setPrompt((p) => (on ? p.replace(i.text, "").replace(/\s{2,}/g, " ").trim() : `${p.trim()} ${i.text}`.trim()))} className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition", on ? "border-accent bg-accent/15 text-white" : "border-white/10 text-ink-200 hover:border-white/25")}>
                    <i.icon className="h-3.5 w-3.5" /> {i.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <button type="button" aria-expanded={more} onClick={() => setMore((m) => !m)} className="flex w-full items-center gap-3 p-5 text-sm font-semibold">
              <Music className="h-4 w-4 text-accent-soft" /> Music & reference video
              {music || reference ? <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent-soft">{Number(!!music) + Number(!!reference)} added</span> : null}
              <ChevronDown className={cn("ml-auto h-4 w-4 transition", more && "rotate-180")} />
            </button>
            {more ? (
              <div className="grid gap-6 border-t border-white/[0.06] p-5 lg:grid-cols-2">
                <Picker title="Music" accept="audio/*" items={assets.filter((a) => a.kind === "AUDIO")} value={music} onChange={setMusic} />
                <Picker title="Copy this video's style" accept="video/*" items={vids.filter((a) => !videos.includes(a.id))} value={reference} onChange={setReference} />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className="fixed inset-x-0 bottom-[60px] z-20 border-t border-white/[0.07] bg-ink-950/90 px-4 py-3 backdrop-blur lg:bottom-0 lg:left-60">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          {step ? <Button size="lg" variant="ghost" className="px-3" aria-label="Back" onClick={() => setStep(step - 1)}><ArrowLeft className="h-5 w-5" /></Button> : null}
          <div className="flex min-w-0 items-center gap-3 text-xs text-ink-200">
            {chosen.length ? <span className="flex items-center gap-1.5"><Film className="h-4 w-4 text-accent-soft" /> {chosen.length} · {formatDuration(total)}</span> : <span>Pick a video</span>}
            {step > 0 && chosen.length ? <span className="hidden items-center gap-1.5 sm:flex"><style.icon className="h-4 w-4 text-accent-soft" /> {style.s.name}</span> : null}
          </div>
          {step < 2 ? (
            <Button size="lg" variant="primary" className="ml-auto" disabled={!videos.length} onClick={() => setStep(step + 1)}>Next <ArrowRight className="h-4 w-4" /></Button>
          ) : (
            <Button size="lg" variant="primary" className="ml-auto" loading={busy} disabled={!videos.length} icon={<Sparkles className="h-4 w-4" />} onClick={start}>Edit my video</Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Picker({ title, accept, items, value, onChange }: { title: string; accept: string; items: Asset[]; value: string | null; onChange: (id: string | null) => void }) {
  return (
    <div>
      <div className="mb-3 text-xs font-medium text-ink-200">{title}</div>
      <div className="grid grid-cols-3 gap-2">
        <Dropzone compact multiple={false} accept={accept} title="Add" onUploaded={(a) => onChange(a[0].id)} />
        {items.slice(0, 8).map((a) => <AssetTile key={a.id} a={a} selected={value === a.id} onClick={() => onChange(value === a.id ? null : a.id)} />)}
      </div>
    </div>
  );
}

function EditProgress({ job, onAgain, onStyleSaved }: { job: AiJob | undefined; onAgain: () => void; onStyleSaved: () => void }) {
  const router = useRouter();
  const out = (job?.output ?? {}) as AutoOutput;
  const doc = useProjectDoc(out.projectId);
  const [saved, setSaved] = useState(false);
  const engine = useStatus()?.engine;

  if (job?.status === "SUCCEEDED" && out.projectId)
    return (
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <ResultPlayer doc={doc} />
        <div className="space-y-3">
          <h1 className="font-display text-2xl font-bold">Your edit is ready</h1>
          {doc ? (
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { v: formatDuration(doc.settings.durationInFrames / doc.settings.fps), l: "length", icon: Clock },
                { v: doc.tracks.flatMap((t) => t.clips).filter((c) => c.type === "video").length, l: "shots", icon: Film },
                { v: doc.tracks.flatMap((t) => t.clips).filter((c) => c.type === "text").length, l: "titles", icon: Layers },
              ].map((s) => <div key={s.l} className="panel flex flex-col items-center gap-0.5 py-3"><s.icon className="mb-1 h-4 w-4 text-accent-soft" /><b className="text-lg tabular-nums">{s.v}</b><span className="text-[11px] text-ink-300">{s.l}</span></div>)}
            </div>
          ) : null}
          <OneClickExport projectId={out.projectId} fps={doc?.settings.fps ?? 30} />
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" icon={<Clapperboard className="h-4 w-4" />} onClick={() => router.push(`/editor/${out.projectId}`)}>Change it</Button>
            <Button size="lg" icon={<RotateCcw className="h-4 w-4" />} onClick={onAgain}>Try again</Button>
          </div>
          {out.styleProfile ? (
            <Button variant="outline" className="w-full" disabled={saved} icon={saved ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />} onClick={async () => {
              try {
                await api("/api/styles", { method: "POST", body: { name: out.styleProfile!.name || "My style", profile: out.styleProfile, sourceAssetId: (job.input as { referenceAssetId?: string | null }).referenceAssetId ?? null } });
                setSaved(true);
                onStyleSaved();
              } catch (e) {
                toast.error((e as Error).message);
              }
            }}>{saved ? "Style saved" : "Save this style"}</Button>
          ) : null}
          {out.summary ? <p className="text-sm leading-relaxed text-ink-200">{out.summary}</p> : null}
          {out.notes?.length ? <details className="text-xs text-ink-300"><summary className="cursor-pointer">Notes</summary>{out.notes.map((n) => <p key={n} className="mt-1">{n}</p>)}</details> : null}
        </div>
      </div>
    );

  const failed = job?.status === "FAILED" || job?.status === "CANCELED";
  const p = job?.progress ?? 0;
  const active = STAGES.reduce((n, s, i) => (p >= s.at ? i : n), 0);
  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <EngineOff />
      <div className="flex justify-center">
        <Ring value={failed ? 1 : p} size={200} stroke={14} tone={failed ? "#fb7185" : "#8b7bff"} label="Edit progress">
          {failed ? <X className="h-14 w-14 text-rose-300" /> : <span className="text-5xl font-bold tabular-nums">{Math.round(p * 100)}<span className="text-2xl text-ink-300">%</span></span>}
        </Ring>
      </div>
      {failed ? (
        <>
          <h1 className="mt-6 text-lg font-semibold">{job.status === "CANCELED" ? "Edit stopped" : "The edit didn't finish"}</h1>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-200">{job.status === "CANCELED" ? "Your credits were returned." : `${job.error ?? "Unknown error"} Your credits were returned.`}</p>
          <Button size="lg" variant="primary" className="mt-5" icon={<RotateCcw className="h-4 w-4" />} onClick={onAgain}>Try again</Button>
        </>
      ) : (
        <>
          <p className="mt-6 text-sm text-ink-200" aria-live="polite">{job?.status === "QUEUED" ? (engine === false ? "Waiting for the render engine" : "In line") : (out.stage ?? "Starting")}</p>
          <div className="mt-6 grid grid-cols-4 gap-2">
            {STAGES.map((s, i) => {
              const done = i < active;
              const now = i === active && job?.status === "RUNNING";
              return (
                <div key={s.label} className={cn("flex flex-col items-center gap-2 rounded-xl border py-4 text-xs transition", now ? "border-accent bg-accent/10" : "border-white/[0.06]", !done && !now && "text-ink-300")}>
                  {done ? <Check className="h-5 w-5 text-emerald-300" /> : <s.icon className={cn("h-5 w-5", now && "animate-pulse text-accent-soft")} />}
                  {s.label}
                </div>
              );
            })}
          </div>
          {job ? <Button variant="ghost" className="mt-6" icon={<X className="h-4 w-4" />} onClick={() => api(`/api/ai/jobs/${job.id}/cancel`, { method: "POST" }).then(() => toast.success("Stopped"), (e) => toast.error((e as Error).message))}>Stop</Button> : null}
        </>
      )}
    </div>
  );
}
