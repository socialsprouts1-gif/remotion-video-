// Writes build/content.json (script lines with placeholders filled) for the Python audio scripts.
import fs from 'node:fs';
import {content, SCENES, fill} from '../src/content.ts';

const out = {
  scenes: SCENES,
  script: Object.fromEntries(SCENES.map((id) => [id, {say: fill(content.script[id].say), tts: fill(content.script[id].tts)}])),
  highlight: content.highlight,
  voice: content.voice,
};
fs.mkdirSync('build', {recursive: true});
fs.writeFileSync('build/content.json', JSON.stringify(out, null, 2));
for (const id of SCENES) {
  const a = out.script[id].say.split(/\s+/).length, b = out.script[id].tts.split(/\s+/).length;
  console.log(`${id.padEnd(13)} say ${a} words · tts ${b} words${a === b ? '' : '  ← MISMATCH: captions fall back to proportional timing'}`);
}
