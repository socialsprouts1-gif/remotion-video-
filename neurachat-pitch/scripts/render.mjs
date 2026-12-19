// Renders both final videos, then a loudness-normalised encode with ffmpeg.
// out/ganesh-krishna-mobile-9x16.mp4 and out/ganesh-krishna-mobile-16x9.mp4
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {content} from '../src/content.ts';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const browserExecutable = process.env.CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const slug = `${content.client.name.split(' ')[0]}-${content.client.shop}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
fs.mkdirSync(path.join(root, 'build'), {recursive: true});
for (const [id, tag] of [['Main9x16', '9x16'], ['Main16x9', '16x9']]) {
  if (only.length && !only.includes(tag)) continue;
  const composition = await selectComposition({serveUrl, id, browserExecutable});
  const raw = path.join(root, `build/${slug}-${tag}.raw.mp4`);
  let last = -1;
  await renderMedia({
    composition, serveUrl, codec: 'h264', outputLocation: raw, browserExecutable, crf: 14,
    concurrency: Number(process.env.CONCURRENCY || 4), chromiumOptions: {gl: 'swangle'},
    onProgress: ({progress}) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; console.log(`${tag} ${p * 5}%`); } },
  });
  const out = path.join(root, `out/${slug}-${tag}.mp4`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], {stdio: 'inherit'});
  console.log('wrote', path.relative(root, out));
}
