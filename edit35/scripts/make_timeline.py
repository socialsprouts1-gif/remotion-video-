"""Build src/timeline.json from the script lines.
Without a voice file the line timing is estimated (2.75 words/s + 0.35 s gap).
With public/audio/voice_lines.json ([{start, end}] per line, from the TTS job) the real timing is used."""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
lines = [l.strip() for l in open(os.path.join(root, 'script_lines.txt'), encoding='utf-8') if l.strip()]
real = os.path.join(root, 'public/audio/voice_lines.json')
LEAD = 0.5
out = []
if os.path.exists(real):
    spans = json.load(open(real))
    for txt, s in zip(lines, spans):
        out.append({'text': txt, 'start': round(LEAD + s['start'], 3), 'end': round(LEAD + s['end'], 3),
                    'segs': [{'c': g['c'], 's': round(LEAD + g['s'], 3), 'e': round(LEAD + g['e'], 3)} for g in s.get('segs', [])]})
else:
    t = LEAD
    for txt in lines:
        d = len(txt.split()) / 2.75
        out.append({'text': txt, 'start': round(t, 3), 'end': round(t + d, 3)})
        t += d + 0.35
dur = round(out[-1]['end'] + 2.2, 2)
json.dump({'duration': dur, 'voice': os.path.exists(real), 'lines': out}, open(os.path.join(root, 'src/timeline.json'), 'w'), indent=1, ensure_ascii=False)
print('duration', dur)
for i, l in enumerate(out):
    print(i, l['start'], l['end'], l['text'][:40])
