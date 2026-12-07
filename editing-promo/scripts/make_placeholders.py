#!/usr/bin/env python3
"""Creates the gradient placeholder footage in public/footage/. Replace any file with your real clip/still
(and update `footage` in src/content.ts)."""
import os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "footage"); os.makedirs(D, exist_ok=True)
def grad(name, w, h, c0, c1, c2=None):
    y, x = np.mgrid[0:h, 0:w]; t = (x / w * 0.45 + y / h * 0.55)[..., None]
    a, b = np.array(c0, float), np.array(c1, float)
    img = a * (1 - t) + b * t
    if c2 is not None:
        r = np.sqrt(((x - w * 0.7) / w) ** 2 + ((y - h * 0.3) / h) ** 2)[..., None]; img = img * (1 - np.exp(-r * 4) * 0.5) + np.array(c2, float) * np.exp(-r * 4) * 0.5
    Image.fromarray(img.clip(0, 255).astype(np.uint8)).save(f"{D}/{name}")
P, L = (720, 1280), (1280, 720)
grad("raw-clip.png", *P, (92, 92, 90), (70, 70, 68))
grad("polished-edit.png", *P, (40, 28, 22), (150, 72, 30), (255, 170, 90))
for i, (c0, c1) in enumerate([((60, 64, 72), (34, 36, 42)), ((72, 60, 52), (40, 32, 30)), ((52, 66, 60), (28, 38, 34))], 1):
    grad(f"feed-{i}.png", *P, c0, c1)
grad("talking-head.png", *L, (48, 44, 42), (88, 70, 58), (200, 150, 110))
grad("b-roll.png", *L, (30, 46, 54), (70, 96, 100), (160, 190, 180))
grad("reel-clip.png", *P, (36, 30, 46), (110, 70, 60), (240, 150, 90))
grad("reel-clip-2.png", *P, (26, 40, 44), (60, 90, 96), (150, 200, 200))
grad("ad-before.png", *L, (96, 96, 94), (74, 74, 72))
grad("ad-after.png", *L, (30, 24, 22), (140, 70, 34), (255, 180, 110))
grad("product.png", *P, (34, 34, 36), (80, 80, 84), (220, 220, 215))
print(sorted(os.listdir(D)))
