// Renders renders/muse-ai-employee-v2-16x9.mp4 (voice only, loudness-normalised).
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const composition = await selectComposition({serveUrl, id: 'Film', browserExecutable});
fs.mkdirSync(path.join(root, 'work'), {recursive: true});
fs.mkdirSync(path.join(root, 'renders'), {recursive: true});
const raw = path.join(root, 'work/film.raw.mp4');
// Render in chunks (fresh compositor each time, capped video cache) so long renders with many clips stay within memory.
// Finished chunks are kept, so a re-run resumes. Video only; the voice is muxed in at the end.
const N = composition.durationInFrames, CH = Number(process.env.CHUNK || 1600);
const parts = [];
for (let a = 0; a < N; a += CH) {
  const b = Math.min(N - 1, a + CH - 1), part = path.join(root, `work/part_${String(a).padStart(5, '0')}.mp4`);
  parts.push(part);
  if (fs.existsSync(part)) continue;
  let last = -1;
  await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: part + '.tmp.mp4', browserExecutable, crf: 14, muted: true, frameRange: [a, b],
    concurrency: Number(process.env.CONCURRENCY || 3), chromiumOptions: {gl: 'swangle'}, offthreadVideoCacheSizeInBytes: 1024 * 1024 * 1024,
    onProgress: ({progress}) => { const p = Math.floor(progress * 4); if (p !== last) { last = p; console.log(`frames ${a}-${b}: ${p * 25}%`); } }});
  fs.renameSync(part + '.tmp.mp4', part);
}
fs.writeFileSync(path.join(root, 'work/parts.txt'), parts.map((p) => `file '${p}'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(root, 'work/parts.txt'), '-i', path.join(root, 'public/audio/voice.wav'),
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'pcm_s16le', '-shortest', raw.replace('.mp4', '.mov')], {stdio: 'inherit'});
const out = path.join(root, 'renders/muse-ai-employee-v2-16x9.mp4');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw.replace('.mp4', '.mov'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
  '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
  '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], {stdio: 'inherit'});
console.log('wrote', path.relative(root, out));
