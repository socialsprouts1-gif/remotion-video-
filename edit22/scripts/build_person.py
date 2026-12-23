#!/usr/bin/env python3
"""person.webm from the RVM matte: graded frame + alpha = max(RVM alpha, fixed laptop mask).
The laptop is static (edges measured at 0.5/4/8.3 s: left x≈200, right x≈1405-1412, top y≈1878 in 1440x2560)."""
import os, sys, subprocess, numpy as np, cv2
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = sys.argv[1]
W, H = 1440, 2560
A = np.memmap(os.path.join(ROOT, "work/rvm_alpha.u8"), np.uint8, "r").reshape(-1, H, W)
lap = np.zeros((H, W), np.uint8)
L, R, T, rad = 197, 1410, 1876, 34
cv2.rectangle(lap, (L + rad, T), (R - rad, H), 255, -1)
cv2.rectangle(lap, (L, T + rad), (R, H), 255, -1)
cv2.circle(lap, (L + rad, T + rad), rad, 255, -1); cv2.circle(lap, (R - rad, T + rad), rad, 255, -1)
lap = cv2.GaussianBlur(lap.astype(np.float32), (0, 0), 2.5)
lut = (np.clip((np.arange(256) / 255.0 - 0.5) * 1.06 + 0.5, 0, 1) * 255).astype(np.uint8)
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-vf", f"scale={W}:{H}:flags=lanczos,fps=30", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
                        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "14M", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", "-auto-alt-ref", "0",
                        os.path.join(ROOT, "public/clips/person.webm")], stdin=subprocess.PIPE)
i = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3 or i >= len(A): break
    f = cv2.LUT(np.frombuffer(b, np.uint8).reshape(H, W, 3), lut).astype(np.float32)
    f[..., 0] *= 1.015; f[..., 2] *= 0.985
    a = np.maximum(A[i].astype(np.float32), lap)
    rgb = cv2.cvtColor(np.clip(f, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)
    enc.stdin.write(np.dstack([rgb, a.astype(np.uint8)]).tobytes()); i += 1
enc.stdin.close(); enc.wait(); print("frames", i)
