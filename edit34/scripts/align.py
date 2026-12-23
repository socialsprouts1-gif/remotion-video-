#!/usr/bin/env python3
"""speech_pieces.txt + raw audio -> src/edit.json. Words are spread by syllable weight over the voiced time of each shot."""
import json, os, re, sys
import numpy as np, soundfile as sf
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SPECIAL = {'WhatsApp': 2, 'NeuraChat': 3, 'Neuraxine': 3, 'real': 1, 'estate': 2, 'follow-up': 3, 'genuinely': 4, 'opportunities': 5, 'qualification': 5, 'appointment': 3, 'enquiries': 4, 'enquiry': 3, 'business': 2, 'customer': 3, 'automate': 3, 'Automated': 4, 'response': 2, 'timely': 2, 'kijiye': 3, 'sochiye': 3, 'chahiye': 3, 'karwaiye': 4, 'conversation': 4, 'communication': 5, 'attention': 3, 'deserves': 2, 'smarter': 2, 'founder': 2, 'agency': 3, 'automation': 4, 'AI': 2, 'opportunity': 5, 'Neuraxine,': 3, "Let's": 1}
def syl(w):
    k = re.sub(r"[^\w-]", '', w)
    if k in SPECIAL: return SPECIAL[k]
    return max(1, len(re.findall(r'[aeiouy]+', k.lower())))
a, sr = sf.read(sys.argv[1]); h = int(sr * 0.02)
e = np.array([20 * np.log10(np.sqrt(np.mean(a[i:i + h] ** 2)) + 1e-9) for i in range(0, len(a) - h, h)])
thr = np.percentile(e, 30) + 6
words = []
for line in open(os.path.join(ROOT, 'speech_pieces.txt')):
    t, txt = line.split('|', 1); a0, a1 = map(float, t.split())
    v = e[int(a0 / 0.02):int(a1 / 0.02)] > thr
    idx = np.where(v)[0]
    s0, s1 = idx[0], idx[-1] + 1
    # voiced frames between first and last voice, with short gaps (<0.12 s) treated as voiced
    vv = v[s0:s1].copy(); gap = 0
    for i in range(len(vv)):
        if not vv[i]: gap += 1
        else:
            if 0 < gap < 6: vv[i - gap:i] = True
            gap = 0
    times = a0 + (s0 + np.where(vv)[0]) * 0.02
    ws = txt.split(); S = np.array([syl(w) for w in ws], float); c = np.concatenate([[0], np.cumsum(S)]) / S.sum()
    for i, w in enumerate(ws):
        s = times[min(len(times) - 1, int(c[i] * len(times)))]
        en = times[min(len(times) - 1, max(0, int(c[i + 1] * len(times)) - 1))] + 0.02
        words.append({'w': w, 's': round(float(s), 3), 'e': round(float(en), 3), 'i': len(words)})
VID = 14.9; dur = VID + 2.2
json.dump({'fps': 30, 'frames': int(round(dur * 30)), 'duration': dur, 'video': VID, 'words': words}, open(os.path.join(ROOT, 'src', 'edit.json'), 'w'), indent=0)
for w in words: print(w['i'], w['w'], w['s'])
