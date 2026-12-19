#!/usr/bin/env python3
"""Five-tasks reel: synthesise the music bed and every sound effect from build/cues.json (run `npm run content` / export-cues first).

Music follows the mood plan:
  hook        soft pad + plucks (curious)
  fear        tense low pulse, dark drone, heartbeat sub
  benefits →  upbeat build at 116 bpm, adds layers through benefits, result, price, why
  cta         punchy full beat, final hit
The music ducks automatically under the voiceover (public/audio/vo.wav).
Outputs public/audio/music.wav and public/audio/sfx.wav (48 kHz stereo).
"""
import json
import os
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
rng = np.random.default_rng(7)

cues = json.load(open(os.path.join(ROOT, 'build', 'cues.json')))
DUR = cues['duration'] + 0.2
N = int(DUR * SR)
S = cues['scenes']


# ------------------------------------------------------------------ helpers
def t_(n):
    return np.arange(n) / SR


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)


def bp(x, f1, f2, order=2):
    return sosfilt(butter(order, [f1, f2], 'band', fs=SR, output='sos'), x)


def expdec(n, tau):
    return np.exp(-t_(n) / tau)


def attack(n, a):
    e = np.ones(n)
    k = min(n, int(a * SR))
    if k > 0:
        e[:k] = np.linspace(0, 1, k)
    return e


def saw(f, n, phase=0.0):
    x = (t_(n) * f + phase) % 1.0
    return 2 * x - 1


def noise(n):
    return rng.standard_normal(n)


def place(buf, x, t, gain=1.0, pan=0.0):
    """mix mono x into stereo buf at time t (seconds)."""
    i = int(round(t * SR))
    if i >= buf.shape[0] or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    x = x[: buf.shape[0] - i]
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * gain * l * 1.414
    buf[i:i + len(x), 1] += x * gain * r * 1.414


def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ------------------------------------------------------------------ drum / synth one-shots
def kick(n_s=0.4, f0=130, f1=44):
    n = int(n_s * SR)
    tt = t_(n)
    f = f1 + (f0 - f1) * np.exp(-tt / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * expdec(n, 0.16)
    x[: int(0.004 * SR)] += noise(int(0.004 * SR)) * 0.3
    return np.tanh(x * 1.6) * 0.9


def clap():
    n = int(0.25 * SR)
    x = np.zeros(n)
    for k, d in enumerate([0, 0.011, 0.022]):
        i = int(d * SR)
        m = n - i
        x[i:] += noise(m) * expdec(m, 0.012 if k < 2 else 0.07)
    return bp(x, 900, 3500) * 0.9


def hat(open_=False):
    n = int((0.22 if open_ else 0.05) * SR)
    return hp(noise(n), 7000) * expdec(n, 0.07 if open_ else 0.014) * 0.5


def bass_note(m, n_s):
    n = int(n_s * SR)
    f = note(m)
    x = np.sin(2 * np.pi * f * t_(n)) + 0.35 * np.sin(4 * np.pi * f * t_(n)) + 0.15 * lp(saw(f, n), 900)
    return x * attack(n, 0.004) * expdec(n, n_s * 0.9) * 0.7


def stab(ms, n_s=0.22, cutoff=2600):
    n = int(n_s * SR)
    x = sum(saw(note(m) * (1 + d), n, rng.random()) for m in ms for d in (-0.004, 0.004))
    return lp(x / (2 * len(ms)), cutoff) * attack(n, 0.003) * expdec(n, n_s * 0.35)


def pluck(m, n_s=0.5):
    n = int(n_s * SR)
    x = saw(note(m), n) * expdec(n, 0.12)
    return lp(x, 2200) * 0.6


def pad(ms, n_s, cutoff=1100):
    n = int(n_s * SR)
    x = sum(saw(note(m) * (1 + d), n, rng.random()) for m in ms for d in (-0.006, 0.0, 0.006))
    x = lp(x / (3 * len(ms)), cutoff)
    e = np.minimum(1, t_(n) / 0.6) * np.minimum(1, (n_s - t_(n)) / 0.5).clip(0, 1)
    return x * e


# ------------------------------------------------------------------ MUSIC
# Upbeat educator groove at 104 bpm in A minor (vi–IV–I–V): light in the hook,
# full beat from task 1, a drop-out on "Sach bataun toh?", everything back for the workflow and CTA.
music = np.zeros((N, 2))
BPM = 104
b = 60 / BPM
bar = 4 * b
chords = [[57, 60, 64], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]]
roots = [33, 29, 36, 31]
t1s = S['t1']['start']
pay = S['payoff']['start']
pay_full = S['payoff']['start'] + 1.15
cta0 = S['cta']['start']
end = cues['duration']
nbars = int(np.ceil(end / bar)) + 1
for bi in range(nbars):
    t0 = bi * bar
    if t0 >= end - 1.2:
        break
    ci = bi % 4
    for q in range(4):
        tq = t0 + q * b
        if tq >= end - 1.2:
            break
        drop = pay <= tq < pay_full
        full = tq >= t1s and not drop
        big = tq >= pay_full
        # pluck arpeggio always (it carries the hook and the drop)
        for e in range(2):
            m = chords[ci][(q * 2 + e) % len(chords[ci])] + 12
            place(music, pluck(m, 0.35), tq + e * b / 2, 0.11 if full else 0.15, pan=(-0.35 if e else 0.35))
        if drop:
            continue
        if tq >= S['intro']['start'] or full:
            place(music, kick(), tq, 0.55 if full else 0.35)
        if full:
            place(music, hat(), tq + b / 2, 0.3, pan=0.2)
            place(music, hat(), tq + b / 4, 0.1, pan=-0.2)
            place(music, hat(), tq + 3 * b / 4, 0.1, pan=-0.2)
            if q in (1, 3):
                place(music, clap(), tq, 0.36)
            for e in range(2):
                place(music, bass_note(roots[ci], b / 2 * 0.9), tq + e * b / 2, 0.4)
            if big:
                place(music, stab([m + 12 for m in chords[ci]], 0.2, 3000), tq + b / 2, 0.1, pan=(-0.2 if q % 2 else 0.2))
    place(music, pad([m + 12 for m in chords[ci]], bar + 0.2, 1300), t0, 0.07 if t0 >= t1s else 0.1)

end_hit = end - 1.2
place(music, kick(0.8, 120, 38), end_hit, 0.7)
place(music, pad([45, 57, 60, 64, 69], 1.2, 1800), end_hit, 0.16)

# duck under VO
vo_path = os.path.join(ROOT, 'public', 'audio', 'vo.wav')
if os.path.exists(vo_path):
    vsr, vo = wavfile.read(vo_path)
    vo = vo.astype(np.float64)
    if vo.ndim > 1:
        vo = vo.mean(axis=1)
    vo /= (np.abs(vo).max() + 1e-9)
    if vsr != SR:
        vo = resample_poly(vo, SR, vsr)
    env = np.zeros(N)
    m = min(N, len(vo))
    env[:m] = np.abs(vo[:m])
    # envelope follower: fast attack, slow release (block based)
    blk = 480
    nb = N // blk
    e = env[: nb * blk].reshape(nb, blk).max(axis=1)
    out = np.zeros(nb)
    cur = 0.0
    for i in range(nb):
        target = min(1.0, e[i] * 3)
        cur = cur + (target - cur) * (0.5 if target > cur else 0.04)
        out[i] = cur
    env = np.repeat(out, blk)
    env = np.pad(env, (0, N - len(env)))
    music *= (1 - 0.45 * env)[:, None]

music = hp(music.T, 30).T

# ------------------------------------------------------------------ SFX
def sfx_ping():
    n = int(0.45 * SR)
    a = np.sin(2 * np.pi * 1568 * t_(n)) * expdec(n, 0.09)
    b2 = np.zeros(n)
    k = int(0.075 * SR)
    b2[k:] = np.sin(2 * np.pi * 2093 * t_(n - k)) * expdec(n - k, 0.14)
    return (a * 0.6 + b2 * 0.7) * attack(n, 0.002) * 0.6


def sfx_ring():
    n = int(1.5 * SR)
    tt = t_(n)
    sel = (np.floor(tt / 0.045) % 2).astype(bool)
    x = np.where(sel, np.sin(2 * np.pi * 1318 * tt), np.sin(2 * np.pi * 1568 * tt))
    gate = ((tt % 0.75) < 0.5).astype(float)
    gate = lp(gate, 60)
    return x * gate * 0.35


def sfx_tick(alt):
    n = int(0.03 * SR)
    x = bp(noise(n), 2500 if alt else 3800, 7000) * expdec(n, 0.004)
    x += np.sin(2 * np.pi * (1800 if alt else 2400) * t_(n)) * expdec(n, 0.006) * 0.4
    return x * 0.8


def sfx_kaching():
    n = int(1.4 * SR)
    x = np.zeros(n)
    k = int(0.05 * SR)
    x[:k] += bp(noise(k), 1200, 5000) * expdec(k, 0.012) * 0.8  # "ka"
    s = int(0.07 * SR)
    m = n - s
    for f, d, g in [(2637, 0.55, 0.5), (3520, 0.45, 0.45), (5274, 0.3, 0.3), (7040, 0.2, 0.2), (3951, 0.5, 0.3)]:
        x[s:] += np.sin(2 * np.pi * f * t_(m)) * expdec(m, d) * g
    for j in range(9):  # coin jingle
        o = s + int(rng.uniform(0.02, 0.35) * SR)
        mm = int(0.12 * SR)
        if o + mm < n:
            x[o:o + mm] += np.sin(2 * np.pi * rng.uniform(4000, 8000) * t_(mm)) * expdec(mm, 0.03) * 0.15
    return x * 0.5


def sfx_thud():
    n = int(0.6 * SR)
    tt = t_(n)
    f = 38 + 70 * np.exp(-tt / 0.06)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * expdec(n, 0.18)
    x += lp(noise(n), 900) * expdec(n, 0.035) * 0.6
    return np.tanh(x * 2.2) * 0.75


def sweep_noise(n_s, f_lo, f_hi, rise=0.6):
    n = int(n_s * SR)
    tt = t_(n) / n_s
    env = np.where(tt < rise, tt / rise, (1 - tt) / (1 - rise)) ** 2
    x = noise(n)
    # time-varying one-pole lowpass
    fc = f_lo + (f_hi - f_lo) * np.sin(np.pi * tt)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.zeros(n)
    acc = 0.0
    for i in range(n):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return hp(y, 150) * env


def sfx_whoosh():
    return sweep_noise(0.55, 300, 3500) * 0.9


def sfx_swoosh():
    return sweep_noise(0.32, 800, 6000, 0.4) * 0.7


def sfx_glitch(n_s=0.32):
    n = int(n_s * SR)
    x = np.zeros(n)
    i = 0
    while i < n:
        seg = int(rng.uniform(0.012, 0.04) * SR)
        seg = min(seg, n - i)
        kind = rng.integers(3)
        tt = t_(seg)
        if kind == 0:
            y = np.sign(np.sin(2 * np.pi * rng.uniform(80, 900) * tt))
        elif kind == 1:
            y = noise(seg)
        else:
            y = np.zeros(seg)
        x[i:i + seg] = np.round(y * 6) / 6
        i += seg
    return bp(x, 200, 6000) * 0.45


def sfx_pop():
    n = int(0.08 * SR)
    f = 500 + 600 * t_(n) / 0.08
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * expdec(n, 0.02) * 0.5


def sfx_click():
    n = int(0.03 * SR)
    return (hp(noise(n), 3000) * expdec(n, 0.003) * 0.6 + np.sin(2 * np.pi * 2000 * t_(n)) * expdec(n, 0.005) * 0.3)


def sfx_scratch():
    n = int(0.3 * SR)
    x = bp(noise(n), 1500, 5000) * np.sin(np.pi * t_(n) / 0.3) ** 0.5
    return x * 0.35


def sfx_riser():
    n = int(0.9 * SR)
    tt = t_(n)
    f = 200 * (6 ** (tt / 0.9))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bp(noise(n), 1000, 8000) * 0.4
    return x * (tt / 0.9) ** 2


def sfx_impact():
    n = int(1.2 * SR)
    x = np.zeros(n)
    k = kick(0.7, 110, 34)
    x[: len(k)] += k
    x += lp(noise(n), 4000) * expdec(n, 0.25) * 0.25
    return x * 0.8



def sfx_flip():
    n = int(0.18 * SR)
    x = sweep_noise(0.18, 1500, 7000, 0.3) * 0.8
    k = int(0.012 * SR)
    x[-k:] += hp(noise(k), 2000) * expdec(k, 0.003) * 0.6
    return x


def sfx_ding():
    n = int(1.2 * SR)
    x = np.zeros(n)
    for f, d, g in [(1760, 0.5, 0.6), (2637, 0.35, 0.35), (3520, 0.2, 0.2)]:
        x += np.sin(2 * np.pi * f * t_(n)) * expdec(n, d) * g
    k = int(0.09 * SR)
    for f, d, g in [(2349, 0.45, 0.5), (3520, 0.3, 0.3)]:
        x[k:] += np.sin(2 * np.pi * f * t_(n - k)) * expdec(n - k, d) * g
    return x * attack(n, 0.002) * 0.45


def sfx_star(pitch=1.0):
    n = int(0.35 * SR)
    f = 1318 * pitch
    return (np.sin(2 * np.pi * f * t_(n)) + 0.4 * np.sin(4 * np.pi * f * t_(n))) * expdec(n, 0.08) * attack(n, 0.002) * 0.45


def sfx_boing():
    n = int(0.45 * SR)
    tt = t_(n)
    f = 220 + 160 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt / 0.15) + 120 * tt
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * expdec(n, 0.14) * 0.6


GEN = {
    'ping': sfx_ping, 'ring': sfx_ring, 'kaching': sfx_kaching, 'thud': sfx_thud, 'whoosh': sfx_whoosh,
    'swoosh': sfx_swoosh, 'glitch': sfx_glitch, 'glitchHit': lambda: sfx_glitch(0.12), 'pop': sfx_pop,
    'click': sfx_click, 'scratch': sfx_scratch, 'riser': sfx_riser, 'impact': sfx_impact,
    'flip': sfx_flip, 'ding': sfx_ding, 'boing': sfx_boing,
}
sfx = np.zeros((N, 2))
tick_i = 0
cache = {}
for h in cues['sfx']:
    ty = h['type']
    if ty == 'star':
        x = sfx_star(h.get('pitch', 1.0))
    elif ty == 'tick':
        x = sfx_tick(tick_i % 2 == 1)
        tick_i += 1
    elif ty in ('whoosh', 'swoosh', 'glitch', 'flip'):
        x = GEN[ty]()  # vary each one
    else:
        if ty not in cache:
            cache[ty] = GEN[ty]()
        x = cache[ty]
    place(sfx, x, h['t'], h['gain'], pan=float(rng.uniform(-0.25, 0.25)))


def write(path, x, peak):
    m = np.abs(x).max() + 1e-9
    x = x / m * peak
    wavfile.write(path, SR, (x * 32767).astype(np.int16))
    print(f'wrote {os.path.relpath(path, ROOT)} ({len(x) / SR:.2f} s)')


out = os.path.join(ROOT, 'public', 'audio')
os.makedirs(out, exist_ok=True)
write(os.path.join(out, 'music.wav'), music, 0.32)
write(os.path.join(out, 'sfx.wav'), sfx, 0.5)
