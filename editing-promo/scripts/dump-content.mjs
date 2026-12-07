// Prints src/content.ts as JSON (used by the Python audio scripts).
import {build} from 'esbuild';
const r = await build({entryPoints: ['src/content.ts'], bundle: true, format: 'esm', write: false, platform: 'node'});
const mod = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
process.stdout.write(JSON.stringify({scenes: mod.scenes, order: mod.SCENE_ORDER}));
