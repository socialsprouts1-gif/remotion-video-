#!/usr/bin/env python3
"""Music + SFX bed, timed from src/timeline.json. Writes public/audio/bed.wav (stereo, already ducked under
the voice-over). The voice-over stays on its own track (public/audio/voiceover.wav) so it can be replaced."""
import os, wave, json
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 44100
TLJ = json.load(open(f"{ROOT}/src/timeline.json"))
T = TLJ["total"]
N = int(T * SR) + 1
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
SC = {s["id"]: s for s in TLJ["scenes"]}
def st(i): return SC[i]["start"]
def en(i): return SC[i]["start"] + SC[i]["dur"]
def line_at(i, li): return SC[i]["lines"][li]["at"]
def word_at(i, li, needle):
    for w in SC[i]["lines"][li]["words"]:
        if needle.lower() in w["w"].lower(): return w["t0"]
    return line_at(i, li)

def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, a):
    y = np.zeros_like(x); s = 0.0; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def hp(x, a): return x - lp(x, a)
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x))
    L[i:j] += x[: j - i] * g * (1 - max(0, pan)); R[i:j] += x[: j - i] * g * (1 + min(0, pan))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- instruments ----------
def tick():  # woodblock clack
    t = t_(0.12); return (np.sin(2 * np.pi * 1850 * t) * 0.6 + np.sin(2 * np.pi * 920 * t)) * np.exp(-t * 55) + hp(rng.standard_normal(len(t)), 0.4) * np.exp(-t * 300) * 0.4
def whoosh(d=0.6, bright=0.25):
    t = t_(d); n = rng.standard_normal(len(t)); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return lp(n, 0.015 + bright * env) * env
def kick(f=48, d=0.45):
    t = t_(d); return np.sin(2 * np.pi * (f + 120 * np.exp(-t * 32)) * t) * np.exp(-t * 6.5)
def hat(o=False):
    t = t_(0.18 if o else 0.05); return hp(rng.standard_normal(len(t)), 0.55) * np.exp(-t * (20 if o else 90))
def clap():
    t = t_(0.22); n = rng.standard_normal(len(t)); return hp(n, 0.25) * (np.exp(-t * 28) + 0.6 * np.exp(-np.maximum(0, t - 0.014) * 30) * (t > 0.014))
def pop(f=700):
    t = t_(0.14); return np.sin(2 * np.pi * (f + 900 * np.exp(-t * 45)) * t) * np.exp(-t * 30)
def keyclick():
    t = t_(0.03); return hp(rng.standard_normal(len(t)), 0.5) * np.exp(-t * 260) + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 200) * 0.3
def ding(m=88):
    t = t_(1.0); return sum(np.sin(2 * np.pi * hz(m) * k * t) * a for k, a in ((1, 1), (2.76, 0.3), (5.4, 0.12))) * np.exp(-t * 5)
def pad(ms, d, cut=0.03):
    t = t_(d); x = sum(np.sin(2 * np.pi * hz(m) * (1 + dt) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * (1 + dt) * t) for m in ms for dt in (-0.002, 0.002))
    env = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.6)
    return lp(x / (2 * len(ms)), cut) * env
def bass(m, d):
    t = t_(d); x = np.sin(2 * np.pi * hz(m) * t) + 0.35 * np.sin(4 * np.pi * hz(m) * t)
    return x * np.minimum(1, t / 0.01) * np.exp(-t * 3)
def snap():
    t = t_(0.5)
    return (np.sin(2 * np.pi * (1400 * np.exp(-t * 18) + 220) * t) * np.exp(-t * 14) * 0.6 + hp(rng.standard_normal(len(t)), 0.3) * np.exp(-t * 70))
def impact():
    t = t_(2.2); n = rng.standard_normal(len(t))
    return kick(38, 2.2) * 1.3 + lp(n, 0.12) * np.exp(-t * 2.5) * 0.5 + np.sin(2 * np.pi * 55 * t) * np.exp(-t * 1.5) * 0.4
def riser(d):
    t = t_(d); n = rng.standard_normal(len(t)); env = (t / d) ** 2.2
    return (lp(n, 0.01 + 0.35 * env) * 0.7 + np.sin(2 * np.pi * (180 + 700 * (t / d) ** 2) * t) * 0.15) * env


def ping():
    t = t_(0.5); return (np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2093 * t)) * np.exp(-t * 9) * 0.7
def ring(d=1.4):
    t = t_(d); tone = np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)
    gate = ((t % 0.6) < 0.4).astype(float) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * t)))
    return tone * gate * 0.35
def clocktick(hi=True):
    t = t_(0.06); return np.sin(2 * np.pi * (3200 if hi else 2300) * t) * np.exp(-t * 160) + hp(rng.standard_normal(len(t)), 0.6) * np.exp(-t * 300) * 0.3
def kaching():
    t = t_(1.6)
    bell = sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * dcy) for f, a, dcy in ((2637, 1, 3.2), (3520, 0.6, 4), (5274, 0.35, 5), (1975, 0.4, 3)))
    drawer = np.zeros(len(t)); d = kick(90, 0.3); drawer[: len(d)] += d * 0.8
    coins = np.zeros(len(t))
    for k in range(10):
        a = int((0.05 + k * 0.035 + rng.uniform(0, 0.02)) * SR); c = t_(0.08); s = np.sin(2 * np.pi * rng.uniform(4000, 7000) * c) * np.exp(-c * 60)
        coins[a: a + len(s)] += s * 0.35
    return bell * 0.55 + drawer + coins
def thud():
    t = t_(0.6); return kick(55, 0.6) * 1.2 + lp(rng.standard_normal(len(t)), 0.08) * np.exp(-t * 18) * 0.6
def glitch(d=0.35):
    t = t_(d); n = rng.standard_normal(len(t)); g = (np.sin(2 * np.pi * 37 * t) > 0).astype(float)
    return (hp(n, 0.3) * g * 0.6 + np.sign(np.sin(2 * np.pi * 110 * t)) * 0.15) * np.exp(-t * 4)

# ---------- 1. hook ----------
add(pad([57, 64, 69, 72], en("hook") + 0.3, 0.02), 0, 0.45)
add(thud(), 0.05, 0.5); add(whoosh(0.5, 0.3), 0.0, 0.35)
add(whoosh(0.4, 0.3), 0.4, 0.3)
for i in range(5): add(ping(), 1.0 + i * 0.22, 0.32, pan=-0.4 + i * 0.2)
add(pop(700), 2.2, 0.35)
# ---------- 2-3. fear: low pulse, ticking, ringing ----------
a, b = st("loss"), en("problems")
t = t_(b - a); drone = (np.sin(2 * np.pi * 41.2 * t) + 0.5 * np.sin(2 * np.pi * 61.7 * t) + 0.25 * np.sin(2 * np.pi * 82.4 * t + np.sin(t * 0.7))) * np.minimum(1, t / 0.6) * np.minimum(1, (b - a - t) / 0.3)
add(lp(drone, 0.05) * 1.6, a, 0.5)
beat = 60 / 76
k = 0
while a + k * beat < b - 0.2:
    tb = a + k * beat; add(kick(45, 0.4), tb, 0.55); add(kick(42, 0.4), tb + 0.22, 0.32); k += 1
for s in ("loss", "problems"): add(glitch(), st(s), 0.5)
add(ring(1.4), st("loss") + 0.05, 0.35)
for i in range(4): add(ping(), st("loss") + 0.3 + i * 0.45, 0.26, pan=-0.3)
tt = st("loss") + 1.6; hi = True
while tt < en("loss") - 0.2: add(clocktick(hi), tt, 0.35); hi = not hi; tt += 0.5
tr = line_at("loss", 3)
add(whoosh(0.6, 0.3), tr - 0.3, 0.4)
for i in range(3): add(ping() * 0.7, tr + 1.2 + i * 0.25, 0.22, pan=0.4)
add(thud(), word_at("loss", 3, "order"), 0.7); add(glitch(0.2), word_at("loss", 3, "order"), 0.3)
cards = [line_at("problems", 0) + 0.05, line_at("problems", 1), line_at("problems", 2), min(en("problems") - 1.4, line_at("problems", 2) + 1.6)]
for c in cards: add(thud() * 0.6, c, 0.45); add(glitch(0.15), c, 0.25)
tt = cards[0]
while tt < cards[0] + 2.4: add(clocktick(), tt, 0.25); tt += 0.5
# ---------- 4-7. upbeat build (112 bpm) ----------
a, b = st("benefits"), st("cta")
add(whoosh(0.7, 0.4), a - 0.3, 0.6); add(riser(0.8) , a - 0.8, 0.35); add(impact() * 0.6, a, 0.5)
B = 60 / 112
prog = [(45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])]
n = 0
while a + n * B < b - 0.05:
    tb = a + n * B
    if n % 8 == 0:
        root, ch = prog[(n // 8) % 4]; add(pad(ch, 8 * B + 0.3, 0.05), tb, 0.33)
    if n % 2 == 0: add(bass(root - 12, 2 * B), tb, 0.45)
    add(kick(), tb, 0.48 if n % 2 == 0 else 0.36)
    if n >= 8 and n % 2 == 1: add(clap(), tb, 0.24)
    add(hat(), tb + B / 2, 0.14)
    if n >= 16: add(hat(), tb + B / 4, 0.06)
    n += 1
bl = [line_at("benefits", k) for k in range(5)]
starts = [a + 0.3, bl[1], bl[2], (bl[2] + bl[3]) / 2, bl[3], bl[4]]
for s0 in starts: add(whoosh(0.35, 0.4), s0 - 0.1, 0.3); add(pop(800), s0 + 0.05, 0.3)
for i in range(14): add(ping() * 0.4, starts[0] + 0.45 + i * 0.07, 0.12, pan=-0.7 + i * 0.1)
for s0, at in ((starts[1], 0.1), (starts[1], 0.95), (starts[2], 0.05)): add(ping(), s0 + at, 0.22)
add(whoosh(0.4, 0.4), st("result") + 0.45, 0.4)
for i in range(4): add(pop(900 + i * 100), st("result") + 0.9 + i * 0.12, 0.2)
p = st("price")
for i in range(4): add(whoosh(0.7, 0.2), p + 0.2 + i * 0.35 + (0.4 if i == 3 else 0), 0.25)
ts = word_at("price", 1, "par"); add(whoosh(0.25, 0.5), ts, 0.4)
tk = word_at("price", 1, "sirf"); add(kaching(), tk, 0.7); add(thud(), tk + 0.35, 0.6)
add(pop(700), line_at("price", 2), 0.3)
for kw in ("official", "saal", "setup", "support"): add(pop(760), word_at("why", 0, kw) - 0.1, 0.32)
# ---------- 8. CTA: punchy 120 bpm + clock ----------
a, b = st("cta"), T
add(impact() * 0.7, a, 0.5)
B = 0.5; n = 0
while a + n * B < b - 1.0:
    tb = a + n * B
    if n % 8 == 0: add(pad([45, 57, 60, 64, 71], 8 * B + 0.3, 0.06), tb, 0.35)
    add(kick(), tb, 0.6); add(bass(33 if (n // 4) % 2 == 0 else 36, B), tb, 0.45)
    if n % 2 == 1: add(clap(), tb, 0.32)
    add(hat(), tb + 0.25, 0.15)
    n += 1
tt = a + 0.05; hi = True
while tt < b - 0.8: add(clocktick(hi), tt, 0.3); hi = not hi; tt += 1.0
add(pop(600), a + 0.6, 0.35); add(impact() * 0.6, b - 1.0, 0.5)

# ---------- duck under VO and write ----------
duck = np.ones(N)
for s in TLJ["scenes"]:
    for l in s["lines"]:
        i0 = int(l["at"] * SR); i1 = int((l["at"] + l["dur"]) * SR); duck[max(0, i0 - 3000): i1 + 6000] = 0.42
duck = np.convolve(duck, np.ones(5000) / 5000, "same")
x = np.stack([L, R], 1); x = x / np.abs(x).max() * 0.55 * duck[:, None]
x = x * np.minimum(1, (T - np.arange(N) / SR) / 0.6)[:, None]
with wave.open(f"{ROOT}/public/audio/bed.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
print("wrote public/audio/bed.wav", T)
