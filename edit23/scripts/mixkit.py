#!/usr/bin/env python3
"""mixkit.py search Q1 Q2 ... → contact sheet of first N results per query (work/mk/<q>.jpg, ids in work/mk/<q>.txt)
   mixkit.py get NAME ID [quality] → public/stock/NAME.mp4 (free Mixkit licence)"""
import os, re, sys, subprocess, urllib.request
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); MK = f'{ROOT}/work/mk'; os.makedirs(MK, exist_ok=True)
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
if sys.argv[1] == 'search':
    for q in sys.argv[2:]:
        h = get(f'https://mixkit.co/free-stock-video/{q}/').decode('utf8', 'ignore')
        ids = list(dict.fromkeys(re.findall(r'assets\.mixkit\.co/videos/(\d+)/\1-360\.mp4', h)))[:12]
        tiles = []
        for i in ids:
            try: open(f'{MK}/{i}.jpg', 'wb').write(get(f'https://assets.mixkit.co/videos/{i}/{i}-thumb-360-0.jpg')); tiles.append(i)
            except Exception: pass
        sheet = Image.new('RGB', (4 * 320, 3 * 190), 'white'); d = ImageDraw.Draw(sheet)
        for k, i in enumerate(tiles):
            im = Image.open(f'{MK}/{i}.jpg').convert('RGB'); im.thumbnail((320, 180))
            sheet.paste(im, ((k % 4) * 320, (k // 4) * 190)); d.rectangle(((k % 4) * 320, (k // 4) * 190, (k % 4) * 320 + 80, (k // 4) * 190 + 22), fill='black'); d.text(((k % 4) * 320 + 4, (k // 4) * 190 + 4), i, fill='white')
        sheet.save(f'{MK}/{q}.jpg'); open(f'{MK}/{q}.txt', 'w').write(' '.join(tiles)); print(q, len(tiles))
else:
    name, i = sys.argv[2], sys.argv[3]; os.makedirs(f'{ROOT}/public/stock', exist_ok=True)
    for qual in ([sys.argv[4]] if len(sys.argv) > 4 else ['1080', '720']):
        try: data = get(f'https://assets.mixkit.co/videos/{i}/{i}-{qual}.mp4'); break
        except Exception: data = None
    tmp = f'{MK}/{i}_src.mp4'; open(tmp, 'wb').write(data)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-an', '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-pix_fmt', 'yuv420p', f'{ROOT}/public/stock/{name}.mp4'], check=True)
    os.remove(tmp); print(name, i, qual)
