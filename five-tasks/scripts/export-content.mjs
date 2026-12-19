// Writes build/content.json for the Python voice script and checks say/tts word counts.
import fs from 'node:fs';
import {content, SCENES} from '../src/content.ts';

const out = {scenes: SCENES, script: content.script, highlight: content.highlight, voice: content.voice};
fs.mkdirSync('build', {recursive: true});
fs.writeFileSync('build/content.json', JSON.stringify(out, null, 2));
for (const id of SCENES) {
  const a = content.script[id].say.split(/\s+/).length, b = content.script[id].tts.split(/\s+/).length;
  console.log(`${id.padEnd(8)} say ${a} · tts ${b}${a === b ? '' : '  ← MISMATCH (captions fall back to proportional timing)'}`);
}
