#!/usr/bin/env python3
"""Robust Video Matting (ResNet50, ONNX) on IMG_4829 at 1440x2560 → work/rvm_alpha.u8 (260 x H x W uint8).
Usage: rvm_matte.py SRC MODEL [max_frames]"""
import os, sys, subprocess, numpy as np, onnxruntime as ort
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC, MODEL = sys.argv[1], sys.argv[2]
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 10**9
W, H = 1440, 2560
so = ort.SessionOptions(); so.intra_op_num_threads = 4
sess = ort.InferenceSession(MODEL, so, providers=["CPUExecutionProvider"])
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
ratio = np.array([0.2], np.float32)
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-vf", f"scale={W}:{H}:flags=lanczos,fps=30", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
out = open(os.path.join(ROOT, "work", "rvm_alpha.u8"), "wb")
n = 0
while n < LIMIT:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    x = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32).transpose(2, 0, 1)[None] / 255.0
    fgr, pha, *rec = sess.run(None, {"src": x, "r1i": rec[0], "r2i": rec[1], "r3i": rec[2], "r4i": rec[3], "downsample_ratio": ratio})
    out.write((np.clip(pha[0, 0], 0, 1) * 255).astype(np.uint8).tobytes())
    n += 1
    if n % 20 == 0: print(n, flush=True)
out.close(); print("frames", n)
