"""Generate the two soft UI sounds: public/sfx/tick.wav (card flip) and pop.wav (bubbles, stars)."""
import numpy as np, wave, os

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")


def write(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.8
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def tick():
    n = int(SR * 0.07); t = np.arange(n) / SR
    rng = np.random.default_rng(1)
    noise = rng.standard_normal(n) * np.exp(-t * 900)
    noise = np.convolve(noise, np.ones(6) / 6, "same")  # soften
    tone = np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 160) * 0.5
    body = np.sin(2 * np.pi * 900 * t) * np.exp(-t * 90) * 0.35
    return noise * 0.6 + tone + body


def pop():
    n = int(SR * 0.12); t = np.arange(n) / SR
    f = 380 + 620 * np.exp(-t * 45)  # quick downward chirp
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = (1 - np.exp(-t * 900)) * np.exp(-t * 38)
    return np.sin(ph) * env + 0.25 * np.sin(2 * ph) * env


os.makedirs(OUT, exist_ok=True)
write("tick.wav", tick())
write("pop.wav", pop())
print("wrote", os.listdir(OUT))
