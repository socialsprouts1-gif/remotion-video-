#!/usr/bin/env python3
"""Soft corporate background bed (synthesised, royalty-free): warm pad + gentle piano arpeggio + light pulse.
Length follows src/timing.json. Writes public/audio/music.wav. Volume is set in content.ts (audioSettings.musicVolume)."""
import os, json, wave
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
T = json.load(open(f"{ROOT}/src/timing.json"))["total"] + 0.5
SR, BPM = 44100, 92
beat = 60 / BPM; bar = 4 * beat
n = int(T * SR); L = np.zeros(n); R = np.zeros(n)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# I – V – vi – IV in D major, with added 9ths for a modern corporate colour
prog = [[50, 57, 62, 66, 69, 76], [45, 57, 61, 64, 69, 71], [47, 54, 59, 62, 66, 73], [43, 55, 59, 62, 67, 74]]
rng = np.random.default_rng(3)
def add(buf, x, t0, g):
    i = int(t0 * SR); j = min(n, i + len(x))
    if i < n: buf[i:j] += x[: j - i] * g
def pluck(f, d=1.6):
    t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 3.2) * np.minimum(1, t * 400)
def pad(fs, d):
    t = np.arange(int(d * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * t * (1 + dt)) for f in fs for dt in (-0.0025, 0.0025)) / (2 * len(fs))
    env = np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 0.9)
    return x * env
def kick():
    t = np.arange(int(0.35 * SR)) / SR
    return np.sin(2 * np.pi * (48 + 70 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
b = 0; t0 = 0.0
while t0 < T:
    ch = prog[b % 4]
    p = pad([hz(m) for m in ch[1:4]], bar + 0.9); add(L, p, t0, 0.22); add(R, p, t0, 0.22)
    bass = pluck(hz(ch[0]), bar); add(L, bass, t0, 0.32); add(R, bass, t0, 0.32)
    arp = [ch[3], ch[4], ch[5], ch[4]] * 2
    for k, m in enumerate(arp):
        x = pluck(hz(m), 1.2); g = 0.11 * (0.85 + 0.3 * rng.random()); pan = 0.35 if k % 2 else -0.35
        add(L, x, t0 + k * beat / 2, g * (1 - pan)); add(R, x, t0 + k * beat / 2, g * (1 + pan))
    if b >= 2:
        for k in range(4):
            add(L, kick(), t0 + k * beat, 0.16); add(R, kick(), t0 + k * beat, 0.16)
    b += 1; t0 += bar
fade = np.ones(n); fi, fo = int(1.5 * SR), int(3 * SR); fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
st = np.stack([L * fade, R * fade], 1); st = st / np.abs(st).max() * 0.8
with wave.open(f"{ROOT}/public/audio/music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes())
print(f"music.wav {T:.1f}s")
