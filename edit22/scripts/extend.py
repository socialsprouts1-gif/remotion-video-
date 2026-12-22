#!/usr/bin/env python3
"""IMG_4829: vertical 4K talking head -> 16:9 3840x2160 for YouTube.
The shot stays on the left; the plain white wall on its right edge is extended to fill the frame.
Extension = the wall's own colour profile (median of the right-edge columns over the whole clip, so
hands near the edge don't smear in), relit per frame, with a soft room falloff and matching grain.
Near the seam it blends from the frame's real edge pixels into that profile so there is no visible join."""
import os, subprocess, sys
import numpy as np, cv2
SRC = sys.argv[1]
OUT = sys.argv[2]
OW, OH, FPS = 3840, 2160, 30
SW = round(2160 * 2160 / 3840 / 2) * 2   # 1216: source scaled to 2160 tall
EXT = OW - SW

def frames():
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-vf", f"scale={SW}:{OH}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(SW * OH * 3)
        if len(b) < SW * OH * 3:
            break
        yield np.frombuffer(b, np.uint8).reshape(OH, SW, 3)

# pass 1: median edge profile (per row) across the clip
edges = [f[:, SW - 16:SW - 4].astype(np.float32).mean(axis=1) for f in frames()]
E = np.stack(edges)                       # (n, H, 3)
prof = np.median(E, axis=0)
prof = cv2.GaussianBlur(prof[:, None, :], (0, 0), sigmaX=1, sigmaY=5)[:, 0, :]
wall = slice(int(OH * 0.05), int(OH * 0.55))   # rows hands never reach, for per-frame relighting

# The wall: one smooth vertical gradient fitted on clean wall rows (no steps, no laptop/hand colours).
DESK = 1915
fit_rows = np.arange(int(OH * 0.04), int(OH * 0.52))
rows = np.arange(OH)
for c in range(3):
    co = np.polyfit(fit_rows / OH, prof[fit_rows, c], 2)
    prof[:, c] = np.polyval(co, rows / OH)
# keep the lower wall from drifting: clamp to the colour range seen on the clean rows
lo, hi = prof[fit_rows].min(axis=0), prof[fit_rows].max(axis=0)
prof = np.clip(prof, lo * 0.96, hi)

# Desk: the real table texture from the bottom-left, stretched along the bottom into long streaks.
gen = frames(); first = next(gen).astype(np.float32); gen.close()
tex = first[DESK:, 8:170]
desk = cv2.resize(tex, (EXT, OH - DESK), interpolation=cv2.INTER_CUBIC)
desk_mask = np.zeros((OH,), np.float32); desk_mask[DESK:] = 1
desk_mask = cv2.GaussianBlur(desk_mask[:, None], (0, 0), sigmaX=0.1, sigmaY=2.5)[:, :, None]
desk_full = np.zeros((OH, EXT, 3), np.float32); desk_full[DESK:] = desk
x = np.arange(EXT, dtype=np.float32) / EXT
fall = (1 - 0.07 * (3 * x**2 - 2 * x**3))[None, :, None]        # gentle room falloff to the right
FEATHER = 48   # the shot's last 48 px fade into the extended wall (hides the join)
fade = np.linspace(1, 0, FEATHER, dtype=np.float32)[None, :, None]
rng = np.random.default_rng(7)

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}", "-r", str(FPS), "-i", "-",
                        "-i", SRC, "-map", "0:v", "-map", "1:a",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-profile:v", "high",
                        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-af", "highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "256k",
                        "-shortest", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
for i, f in enumerate(frames()):
    gain = (E[i][wall].mean(axis=0) / (prof[wall].mean(axis=0) + 1e-6))[None, None, :]
    base = prof[:, None, :] * gain * fall                          # (H, EXT, 3)
    ext = base * (1 - desk_mask) + desk_full * gain * desk_mask
    grain = rng.normal(0, 1.6, (OH, EXT, 1)).astype(np.float32)
    out = np.empty((OH, OW, 3), np.float32)
    out[:, :SW] = f
    out[:, SW:] = ext + grain
    # feather the shot's right edge into the extension (wall rows), same pixels continued leftwards
    band = out[:, SW - FEATHER:SW]
    under = np.repeat(ext[:, :1], FEATHER, axis=1)
    m = fade * (1 - desk_mask) + desk_mask   # keep the real desk/laptop crisp at the bottom
    out[:, SW - FEATHER:SW] = band * m + under * (1 - m) if False else band * (1 - (1 - fade) * (1 - desk_mask) * 0.85) + under * ((1 - fade) * (1 - desk_mask) * 0.85)
    enc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait()
print("frames", i + 1)
