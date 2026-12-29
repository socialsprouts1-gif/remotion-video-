/**
 * Reads duration, size, frame rate and "has audio" from an MP4/MOV header without FFmpeg,
 * fetching only the bytes it needs. Returns null when the file isn't MP4/MOV.
 */
export interface Mp4Meta { durationSec: number; width: number | null; height: number | null; fps: number | null; hasAudio: boolean }
type Read = (start: number, end: number) => Promise<Buffer>;

interface Box { type: string; body: Buffer }
function boxes(b: Buffer): Box[] {
  const out: Box[] = [];
  for (let o = 0; o + 8 <= b.length; ) {
    let size = b.readUInt32BE(o);
    const type = b.toString("latin1", o + 4, o + 8);
    let head = 8;
    if (size === 1 && o + 16 <= b.length) {
      size = Number(b.readBigUInt64BE(o + 8));
      head = 16;
    } else if (size === 0) size = b.length - o;
    if (size < head) break;
    out.push({ type, body: b.subarray(o + head, Math.min(b.length, o + size)) });
    o += size;
  }
  return out;
}
const find = (b: Buffer | undefined, ...path: string[]): Buffer | undefined => path.reduce<Buffer | undefined>((cur, t) => (cur ? boxes(cur).find((x) => x.type === t)?.body : undefined), b);

/** mvhd / mdhd: timescale + duration (version 0 or 1). */
function duration(b: Buffer | undefined) {
  if (!b || b.length < 20) return null;
  const v1 = b[0] === 1;
  const scale = b.readUInt32BE(v1 ? 20 : 12);
  const d = v1 ? Number(b.readBigUInt64BE(24)) : b.readUInt32BE(16);
  return scale ? d / scale : null;
}

export async function readMp4Meta(read: Read, total: number): Promise<Mp4Meta | null> {
  let moov: Buffer | null = null;
  for (let o = 0, i = 0; o + 8 <= total && i < 64; i++) {
    const h = await read(o, Math.min(total, o + 16) - 1);
    let size = h.readUInt32BE(0);
    const type = h.toString("latin1", 4, 8);
    if (i === 0 && !["ftyp", "moov", "wide", "mdat", "free", "skip"].includes(type)) return null;
    let head = 8;
    if (size === 1) {
      size = Number(h.readBigUInt64BE(8));
      head = 16;
    } else if (size === 0) size = total - o;
    if (size < head) return null;
    if (type === "moov") {
      if (size > 64 * 1024 * 1024) return null;
      moov = await read(o + head, Math.min(total, o + size) - 1);
      break;
    }
    o += size;
  }
  if (!moov) return null;
  const durationSec = duration(find(moov, "mvhd"));
  if (!durationSec) return null;
  const meta: Mp4Meta = { durationSec, width: null, height: null, fps: null, hasAudio: false };
  for (const t of boxes(moov).filter((b) => b.type === "trak")) {
    const kind = find(t.body, "mdia", "hdlr")?.toString("latin1", 8, 12);
    if (kind === "soun") meta.hasAudio = true;
    if (kind !== "vide" || meta.width) continue;
    const tk = find(t.body, "tkhd");
    if (tk) {
      const m = tk[0] === 1 ? 52 : 40; // transform matrix, then width/height as 16.16 fixed point
      let w = Math.round(tk.readUInt32BE(m + 36) / 65536);
      let h = Math.round(tk.readUInt32BE(m + 40) / 65536);
      if (tk.readInt32BE(m) === 0 && tk.readInt32BE(m + 4) !== 0) [w, h] = [h, w]; // rotated by 90/270 degrees
      meta.width = w || null;
      meta.height = h || null;
    }
    const d = duration(find(t.body, "mdia", "mdhd"));
    const stts = find(t.body, "mdia", "minf", "stbl", "stts");
    if (d && stts) {
      let n = 0;
      const count = stts.readUInt32BE(4);
      for (let i = 0; i < count && 12 + i * 8 <= stts.length; i++) n += stts.readUInt32BE(8 + i * 8);
      if (n > 1) meta.fps = Math.round((n / d) * 100) / 100;
    }
  }
  return meta;
}
