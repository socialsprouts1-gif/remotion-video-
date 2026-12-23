#!/usr/bin/env python3
"""public/clips/person.webm (1080x1920, VP9 + alpha) = lightly graded frame + RVM alpha (work/rvm_alpha.u8).
No laptop mask: the film frames the person so the laptop lid line (≥72% of height) sits below the frame.
Alpha is cleaned: tiny specks removed (keep components connected to the body), edges kept as RVM made them."""
import os, sys, subprocess, numpy as np, cv2
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = sys.argv[1]; LIMIT = int(sys.argv[2]) if len(sys.argv) > 2 else 10**9
W, H = 1080, 1920
A = np.memmap(os.path.join(ROOT, "work/rvm_alpha.u8"), np.uint8, "r")
N = min(LIMIT, A.size // (W * H)); A = A[: N * W * H].reshape(N, H, W)
lut = (np.clip((np.arange(256) / 255.0 - 0.5) * 1.06 + 0.5, 0, 1) * 255).astype(np.uint8)
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-vf", f"scale={W}:{H}:flags=lanczos,fps=30", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
                        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "8M", "-deadline", "realtime", "-cpu-used", "6", "-row-mt", "1", "-auto-alt-ref", "0",
                        os.path.join(ROOT, "public/clips/person.webm")], stdin=subprocess.PIPE)
for i in range(N):
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = cv2.LUT(np.frombuffer(b, np.uint8).reshape(H, W, 3), lut).astype(np.float32)
    f[..., 0] *= 1.015; f[..., 2] *= 0.985
    a = A[i].copy()
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8), 8)
    if n > 2:
        big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        keep = np.isin(lab, [j for j in range(1, n) if j == big or st[j, cv2.CC_STAT_AREA] > 4000])
        a = (a * cv2.dilate(keep.astype(np.uint8), np.ones((9, 9), np.uint8))).astype(np.uint8)
    rgb = cv2.cvtColor(np.clip(f, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)
    enc.stdin.write(np.dstack([rgb, a]).tobytes())
    if i % 1000 == 0: print(i, flush=True)
enc.stdin.close(); enc.wait(); dec.kill(); print("frames", N)
