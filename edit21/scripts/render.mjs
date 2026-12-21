// Renders renders/neuraxine-gym-enquiries-9x16.mp4 (voice only, loudness-normalised).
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
let last = -1;
await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: raw, browserExecutable, crf: 14,
  concurrency: Number(process.env.CONCURRENCY || 4), chromiumOptions: {gl: 'swangle'},
  onProgress: ({progress}) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; console.log(`${p * 5}%`); } }});
const out = path.join(root, 'renders/neuraxine-gym-enquiries-9x16.mp4');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
  '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
  '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], {stdio: 'inherit'});
console.log('wrote', path.relative(root, out));
