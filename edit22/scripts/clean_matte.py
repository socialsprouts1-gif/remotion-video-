#!/usr/bin/env python3
"""Remove the patterned-wallpaper leak from the left edge of person.webm's alpha (the segmenter picks up
bits of the grey/orange wall beside his right arm). A fixed, feathered keep-out zone: the strip left of his
shoulder above the elbow line, and the outermost edge strip. His arm and hands never enter it."""
import os, subprocess, numpy as np, cv2
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
src = os.path.join(ROOT, "public/clips/person.webm"); tmp = os.path.join(ROOT, "work/person_clean.webm")
W, H = 1440, 2560
keep = np.ones((H, W), np.float32)
keep[: int(H * 0.66), : int(W * 0.21)] = 0
keep[:, : int(W * 0.06)] = 0
keep = cv2.GaussianBlur(keep, (0, 0), 18)
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-c:v", "libvpx-vp9", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
                        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "12M", "-deadline", "realtime", "-cpu-used", "8", "-row-mt", "1", "-auto-alt-ref", "0", tmp], stdin=subprocess.PIPE)
n = 0
while True:
    b = dec.stdout.read(W * H * 4)
    if len(b) < W * H * 4: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 4).copy()
    f[..., 3] = (f[..., 3].astype(np.float32) * keep).astype(np.uint8)
    enc.stdin.write(f.tobytes()); n += 1
enc.stdin.close(); enc.wait(); os.replace(tmp, src); print("frames", n)
