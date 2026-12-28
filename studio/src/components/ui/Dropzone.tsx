"use client";
import { useRef, useState } from "react";
import { Plus, UploadCloud } from "lucide-react";
import { cn } from "@/lib/cn";
import { Ring } from "./charts";
import type { Asset } from "@/components/editor/assets-store";
import { useUploader } from "@/components/editor/panels/MediaPanel";

/** Big "drop it here" target: click, tap or drag. Shows live upload percent in place. */
export function Dropzone({ accept = "video/*", title = "Drop your video", onUploaded, compact, multiple = true, className }: { accept?: string; title?: string; onUploaded: (a: Asset[]) => void; compact?: boolean; multiple?: boolean; className?: string }) {
  const { upload, uploads } = useUploader();
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const now = uploads[0];
  const go = async (files: FileList | File[]) => {
    if (now || !files.length) return;
    const done = await upload(Array.from(files));
    if (done.length) onUploaded(done);
  };
  return (
    <div
      className={cn(
        "group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition focus-within:border-accent",
        compact ? "min-h-[116px] gap-2 p-3" : "min-h-[240px] gap-4 p-8",
        over ? "border-accent bg-accent/10" : "border-white/15 bg-white/[0.02] hover:border-accent/60 hover:bg-accent/[0.04]",
        className,
      )}
      onClick={() => !now && input.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); void go(e.dataTransfer.files); }}
    >
      <input ref={input} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ""; void go(f); }} />
      {now ? (
        <>
          <Ring value={now.progress} size={compact ? 64 : 112} stroke={compact ? 6 : 10} label="Upload">
            <span className={cn("font-semibold tabular-nums", compact ? "text-sm" : "text-2xl")}>{Math.round(now.progress * 100)}%</span>
          </Ring>
          <div className="max-w-full truncate text-xs text-ink-200">{now.stage}</div>
        </>
      ) : (
        <button type="button" className="flex flex-col items-center gap-3 outline-none" onClick={(e) => { e.stopPropagation(); input.current?.click(); }}>
          <span className={cn("flex items-center justify-center rounded-2xl bg-accent text-white shadow-glow transition group-hover:scale-105", compact ? "h-10 w-10" : "h-16 w-16")}>
            {compact ? <Plus className="h-5 w-5" /> : <UploadCloud className="h-8 w-8" />}
          </span>
          <span className={compact ? "text-xs font-medium" : "text-lg font-semibold"}>{title}</span>
        </button>
      )}
    </div>
  );
}
