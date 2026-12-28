"use client";
import { useEffect, useState } from "react";
import { Player } from "@remotion/player";
import { CheckCircle2, Download } from "lucide-react";
import { api, formatBytes } from "@/lib/api";
import { ProjectComposition } from "@/remotion/ProjectComposition";
import type { ExportSettings, ProjectDoc } from "@/lib/project/schema";
import { Button, Spinner } from "@/components/ui";
import { Ring } from "@/components/ui/charts";
import { toast } from "@/components/ui/toast";
import type { ExportJob } from "@/components/editor/ExportDialog";

export function useProjectDoc(id: string | undefined) {
  const [doc, setDoc] = useState<ProjectDoc | null>(null);
  useEffect(() => {
    setDoc(null);
    if (id) api<{ project: { document: ProjectDoc } }>(`/api/projects/${id}`).then((r) => setDoc(r.project.document), (e) => toast.error((e as Error).message));
  }, [id]);
  return doc;
}

export function ResultPlayer({ doc }: { doc: ProjectDoc | null }) {
  if (!doc) return <div className="flex h-72 items-center justify-center"><Spinner /></div>;
  const { width, height, fps, durationInFrames } = doc.settings;
  return (
    <Player
      component={ProjectComposition}
      inputProps={{ doc }}
      compositionWidth={width}
      compositionHeight={height}
      durationInFrames={Math.max(1, durationInFrames)}
      fps={fps}
      controls
      style={{ aspectRatio: `${width}/${height}`, maxHeight: "60vh", maxWidth: "100%", width: height > width ? `calc(60vh * ${width / height})` : "100%", margin: "0 auto", borderRadius: 16, overflow: "hidden", background: "#000" }}
    />
  );
}

/** One button from "edit ready" to a downloaded MP4. */
export function OneClickExport({ projectId, fps }: { projectId: string; fps: number }) {
  const [job, setJob] = useState<ExportJob | null>(null);
  const [busy, setBusy] = useState(false);
  const running = job && ["QUEUED", "RUNNING"].includes(job.status);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => void api<{ export: ExportJob }>(`/api/exports/${job.id}`).then((r) => setJob(r.export), () => undefined), 2000);
    return () => clearInterval(t);
  }, [running, job?.id]);

  async function start() {
    setBusy(true);
    try {
      const settings: ExportSettings = { format: "mp4", resolution: "1080p", fps: ([24, 25, 30, 50, 60].includes(fps) ? fps : 30) as 30, aspectRatio: "project", quality: "high", watermark: false, watermarkText: "Made with Lumora", includeAudio: true, range: null };
      setJob((await api<{ export: ExportJob }>("/api/exports", { method: "POST", body: { projectId, settings } })).export);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (running)
    return (
      <div className="flex items-center gap-4 rounded-2xl bg-white/[0.04] p-4">
        <Ring value={job.progress} size={72} stroke={7} label="Export"><b className="text-sm tabular-nums">{Math.round(job.progress * 100)}%</b></Ring>
        <div className="text-sm">
          <div className="font-semibold">Making your MP4</div>
          <div className="text-xs text-ink-300">You can leave. It&apos;ll be in Exports.</div>
        </div>
      </div>
    );
  if (job?.downloadUrl)
    return (
      <a href={job.downloadUrl} className="flex h-14 items-center justify-center gap-2 rounded-xl bg-emerald-500 text-base font-semibold text-ink-950 transition hover:bg-emerald-400">
        <CheckCircle2 className="h-5 w-5" /> Save video {job.outputBytes ? `(${formatBytes(job.outputBytes)})` : ""}
      </a>
    );
  return (
    <>
      <Button variant="primary" loading={busy} size="xl" className="w-full" icon={<Download className="h-5 w-5" />} onClick={start}>Get my video</Button>
      {job?.status === "FAILED" ? <p className="text-xs text-rose-300">{job.error}</p> : null}
    </>
  );
}

