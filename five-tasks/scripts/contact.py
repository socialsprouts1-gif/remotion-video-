#!/usr/bin/env python3
"""Contact sheet of out/stills/<fmt>-*.png with the 9:16 safe areas (top 250 / bottom 350) drawn in. Usage: contact.py 9x16 [names...]"""
import os, sys
from PIL import Image, ImageDraw
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fmt = sys.argv[1]
names = sys.argv[2:] or ['hook', 'fearLoss', 'fearProblems', 'benefits', 'result', 'price', 'why', 'cta']
ims = []
for n in names:
    p = os.path.join(root, 'out/stills', f'{fmt}-{n}.png')
    im = Image.open(p).convert('RGB')
    if fmt == '9x16':
        d = ImageDraw.Draw(im)
        d.line([(0, 250), (1080, 250)], fill=(0, 200, 255), width=4)
        d.line([(0, 1570), (1080, 1570)], fill=(0, 200, 255), width=4)
    ims.append(im)
w, h = ims[0].size
cols = 4
s = 0.4 if fmt == '9x16' else 0.3
tw, th = int(w * s), int(h * s)
sheet = Image.new('RGB', (cols * tw + (cols + 1) * 10, ((len(ims) + cols - 1) // cols) * (th + 10) + 10), (60, 60, 60))
for i, im in enumerate(ims):
    sheet.paste(im.resize((tw, th)), (10 + (i % cols) * (tw + 10), 10 + (i // cols) * (th + 10)))
out = os.path.join(root, 'out/stills', f'sheet-{fmt}.png')
sheet.save(out)
print(out)
