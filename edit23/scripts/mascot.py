#!/usr/bin/env python3
"""Cut the Muse mascot and the blue 'Muse' wordmark out of footage/muse_ref.png → public/brand/*.png"""
import os, numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
os.makedirs(f'{ROOT}/public/brand', exist_ok=True)
im = Image.open(f'{ROOT}/footage/muse_ref.png').convert('RGB')
# mascot: left 0..400 px, minus the Meta mark in the bottom-left corner
crop = im.crop((60, 0, 400, 414))
big = crop.resize((crop.width * 3, crop.height * 3), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
cut = remove(big, session=new_session('isnet-general-use'), alpha_matting=True, alpha_matting_foreground_threshold=235, alpha_matting_background_threshold=20)
a = np.array(cut)[..., 3]; ys, xs = np.where(a > 20)
cut = cut.crop((xs.min() - 6, ys.min() - 6, xs.max() + 6, ys.max() + 6))
cut.save(f'{ROOT}/public/brand/mascot.png'); print('mascot', cut.size)
# wordmark: blue pixels → alpha
wm = np.array(im.crop((470, 105, 640, 180))).astype(np.float32)
blue = np.clip(((wm[..., 2] - (wm[..., 0] + wm[..., 1]) / 2) / 120 - 0.38) / 0.45, 0, 1)
rgba = np.zeros(wm.shape[:2] + (4,), np.uint8); rgba[..., 0:3] = (16, 76, 228); rgba[..., 3] = (blue * 255).astype(np.uint8)
w = Image.fromarray(rgba); bb = w.getbbox(); w = w.crop(bb); w = w.resize((w.width * 4, w.height * 4), Image.LANCZOS)
w.save(f'{ROOT}/public/brand/wordmark.png'); print('wordmark', w.size)
