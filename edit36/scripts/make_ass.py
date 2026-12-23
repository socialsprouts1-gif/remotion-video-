"""lines.txt ("start end|text" per spoken chunk) + audio -> captions.ass
Words are timed over the voiced frames of each chunk by syllable weight, then grouped 2-4 words per caption."""
import re, sys, numpy as np, soundfile as sf

a, sr = sf.read('a.wav'); h = int(sr * 0.02)
e = np.array([20 * np.log10(np.sqrt(np.mean(a[i:i + h] ** 2)) + 1e-9) for i in range(0, len(a) - h, h)])
thr = np.percentile(e, 30) + 6
V = e > thr

def syl(w):
    k = re.sub(r"[^\w]", '', w.lower())
    return max(1, len(re.findall(r'[aeiouy]+', k)))

words = []
for line in open('lines.txt', encoding='utf-8'):
    line = line.strip()
    if not line or line.startswith('#'): continue
    t, txt = line.split('|', 1); a0, a1 = map(float, t.split())
    v = V[int(a0 / 0.02):int(a1 / 0.02)].copy()
    idx = np.where(v)[0]
    if len(idx) == 0: idx = np.arange(len(v))
    s0, s1 = idx[0], idx[-1] + 1
    vv = v[s0:s1]; gap = 0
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
        words.append([w, float(s), float(en), i == len(ws) - 1])

# group: greedy up to 3 words / 19 chars; break at punctuation once a group has 2+ words; merge lone tails back
groups = []; cur = []
for w in words:
    if cur and (len(' '.join(x[0] for x in cur + [w])) > 19 or len(cur) >= 3):
        groups.append(cur); cur = []
    cur.append(w)
    if w[3] or (re.search(r'[,.?!]$', w[0]) and len(cur) >= 2):
        groups.append(cur); cur = []
if cur: groups.append(cur)
merged = []
for g in groups:
    if merged and len(g) == 1 and len(' '.join(x[0] for x in merged[-1] + g)) <= 26 and g[0][1] - merged[-1][-1][2] < 0.4:
        merged[-1] = merged[-1] + g
    else:
        merged.append(g)
groups = merged

def ts(t):
    t = max(0, t); hh = int(t // 3600); mm = int(t % 3600 // 60); ss = t % 60
    return '%d:%02d:%05.2f' % (hh, mm, ss)

head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter,70,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,3,2,80,80,%d,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
MARGIN = int(sys.argv[1]) if len(sys.argv) > 1 else 470
out = [head % MARGIN]
for k, g in enumerate(groups):
    st = g[0][1]
    en = groups[k + 1][0][1] if k + 1 < len(groups) and groups[k + 1][0][1] - g[-1][2] < 0.45 else g[-1][2] + 0.25
    txt = ' '.join(x[0] for x in g).rstrip(',.')
    # quick pop-in like standard reel captions
    out.append('Dialogue: 0,%s,%s,Cap,,0,0,0,,{\\fscx92\\fscy92\\t(0,90,\\fscx100\\fscy100)}%s' % (ts(st), ts(en - 0.01), txt))
open('captions.ass', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
for g in groups: print('%.2f-%.2f  %s' % (g[0][1], g[-1][2], ' '.join(x[0] for x in g)))
