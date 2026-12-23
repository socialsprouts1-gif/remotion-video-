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
Style: Cap,Inter Black,78,&H00FFFFFF,&H00FFFFFF,&H00000000,&H78000000,0,0,0,0,100,100,1,0,1,7,4,2,70,70,%d,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
MARGIN = int(sys.argv[1]) if len(sys.argv) > 1 else 470
out = [head % MARGIN]
HL = '&H0000D4FF&'   # yellow (BGR)
for k, g in enumerate(groups):
    st = g[0][1]
    en = groups[k + 1][0][1] if k + 1 < len(groups) and groups[k + 1][0][1] - g[-1][2] < 0.45 else g[-1][2] + 0.25
    ws = [x[0].rstrip(',.').upper() if j == len(g) - 1 else x[0].upper() for j, x in enumerate(g)]
    for j in range(len(g)):
        t0 = st if j == 0 else g[j][1]
        t1 = g[j + 1][1] if j + 1 < len(g) else en
        if t1 - t0 < 0.02: continue
        txt = ' '.join(('{\\c%s}%s{\\c&HFFFFFF&}' % (HL, w)) if i == j else w for i, w in enumerate(ws))
        pop = '{\\fscx88\\fscy88\\t(0,100,\\fscx100\\fscy100)}' if j == 0 else ''
        out.append('Dialogue: 0,%s,%s,Cap,,0,0,0,,%s%s' % (ts(t0), ts(t1 - 0.005), pop, txt))
open('captions.ass', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
for g in groups: print('%.2f-%.2f  %s' % (g[0][1], g[-1][2], ' '.join(x[0] for x in g)))
