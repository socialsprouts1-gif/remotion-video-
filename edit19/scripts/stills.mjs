// node scripts/stills.mjs 1.5 7.2 ...  -> work/stills/t<sec>.jpg
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const composition = await selectComposition({serveUrl, id: 'Film', browserExecutable});
fs.mkdirSync(path.join(root, 'work/stills'), {recursive: true});
for (const s of process.argv.slice(2)) {
  const frame = Math.round(Number(s) * 30);
  await renderStill({composition, serveUrl, frame, output: path.join(root, `work/stills/t${s}.jpg`), imageFormat: 'jpeg', browserExecutable, chromiumOptions: {gl: 'swangle'}});
}
console.log('ok');
