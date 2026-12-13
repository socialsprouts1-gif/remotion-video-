// Prints src/content.ts as JSON (used by the Python audio scripts).
import {build} from 'esbuild';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = await build({entryPoints: [path.join(root, 'src/content.ts')], bundle: true, format: 'esm', write: false, platform: 'node'});
const mod = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
process.stdout.write(JSON.stringify(mod));
