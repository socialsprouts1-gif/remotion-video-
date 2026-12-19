// Renders one still per scene (near the end of each scene, when everything is on screen) for 9:16 and 16:9,
// into out/stills/. Usage: node scripts/stills.mjs [--times 12.3,40.1]  (extra absolute seconds)
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const T = JSON.parse(fs.readFileSync(path.join(root, 'src/timing.json')));
const outDir = path.join(root, 'out/stills');
fs.mkdirSync(outDir, {recursive: true});
const browserExecutable = process.env.CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

const extra = (process.argv.find((a) => a.startsWith('--times=')) || '').replace('--times=', '').split(',').filter(Boolean).map(Number);
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const frames = T.scenes.map((s) => ({name: s.id, frame: s.from + s.frames - Math.round(T.fps * 0.6)}));
extra.forEach((t) => frames.push({name: `t${t}`, frame: Math.round(t * T.fps)}));
const formats = (process.argv.includes('--portrait-only') ? ['Main9x16'] : ['Main9x16', 'Main16x9']);
for (const id of formats) {
  const composition = await selectComposition({serveUrl, id, inputProps: {audio: false}, browserExecutable});
  for (const f of frames) {
    const output = path.join(outDir, `${id === 'Main9x16' ? '9x16' : '16x9'}-${f.name}.png`);
    await renderStill({composition, serveUrl, frame: f.frame, output, inputProps: {audio: false}, browserExecutable, chromiumOptions: {gl: 'swangle'}});
    console.log('still', path.relative(root, output));
  }
}
