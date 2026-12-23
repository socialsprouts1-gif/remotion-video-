"""Swap Vezly branding for NeuraChat in the finished reel, keeping every other pixel as is.
1) opening pill "Hello, Vezly user" -> "Hello, NeuraChat user" (Hello / user / emoji pixels reused from the source)
2) spoken "Vezly" removed (0.333-0.567 s cut)
3) end-card wordmark vezly -> neurachat (same font family, colours, dot)
"""
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FR = 'fr/%04d.png'
N = 988
FONT_PILL = ImageFont.truetype('../fontpkg2/mulish800.ttf', 52)
FONT_LOGO = '../fontpkg2/mulish900.ttf'
GREEN = (135, 184, 65)
INK = (7, 13, 5)
CUT = set(range(11, 18))  # frames 11..17 (t 0.333..0.567) hold the spoken "Vezly"

def load(i):
    return np.array(Image.open(FR % i).convert('RGB')).astype(np.float32)

# ------------------------------------------------------------------ pill
OX0, OY0, OX1, OY1 = 78, 267, 643, 349   # old pill
R = 20
H = OY1 - OY0

def rrect_mask(w, h, r, x0=0, y0=0, W=720, Hh=1280, ss=4):
    m = Image.new('L', (W * ss, Hh * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([x0 * ss, y0 * ss, (x0 + w) * ss - 1, (y0 + h) * ss - 1], r * ss, fill=255)
    return np.array(m.resize((W, Hh), Image.LANCZOS)).astype(np.float32) / 255

old_mask = rrect_mask(OX1 - OX0, H, R, OX0, OY0)

# NeuraChat box, same height / padding as the Vezly box (262..414 x 290..333, text 271..406)
def text_w(s):
    b = FONT_PILL.getbbox(s); return b[2] - b[0]
extra = text_w('NeuraChat') - text_w('Vezly')
BOXW = 153 + extra
HELLO = (85, 255)     # source columns (pill content) for "Hello,"
USER = (416, 637)     # source columns for "user 👋"
CW = (HELLO[1] - HELLO[0]) + 7 + BOXW + 2 + (USER[1] - USER[0])
S = min(1.0, 630 / CW)
NPW = int(round(CW * S + 14))
NX0 = 360 - NPW // 2
new_mask = rrect_mask(NPW, H, R, NX0, OY0)
print('box', BOXW, 'content', CW, 'scale', round(S, 3), 'new pill x', NX0, NX0 + NPW)

def box_img(alpha=1.0, sc=1.0):
    """green box + NeuraChat text, RGBA, native scale, height H (pill coords)."""
    im = Image.new('RGBA', (BOXW, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 290 - OY0, BOXW - 1, 333 - OY0], 7, fill=GREEN + (255,))
    b = FONT_PILL.getbbox('Vezly')
    # same baseline as source: Vezly glyph top 290 -> text drawn so its bbox top lands where the source glyphs do
    d.text((271 - 262 - b[0], 290 - OY0 - b[1] + 0), 'NeuraChat', font=FONT_PILL, fill=INK + (255,))
    if sc != 1.0:
        w2, h2 = int(BOXW * sc), int(H * sc)
        im2 = im.resize((w2, h2), Image.LANCZOS)
        im = Image.new('RGBA', (BOXW, H), (0, 0, 0, 0)); im.paste(im2, ((BOXW - w2) // 2, (H - h2) // 2))
    if alpha < 1:
        a = np.array(im); a[..., 3] = (a[..., 3] * alpha).astype(np.uint8); im = Image.fromarray(a)
    return im

def content(src, box_a, box_sc=1.0):
    """native-scale pill content built from a source frame whose pill is opaque."""
    c = Image.new('RGB', (CW, H), (255, 255, 255))
    crop = Image.fromarray(src[OY0:OY1].astype(np.uint8))
    c.paste(crop.crop((HELLO[0], 0, HELLO[1], H)), (0, 0))
    ux = (HELLO[1] - HELLO[0]) + 7 + BOXW + 2
    c.paste(crop.crop((USER[0], 0, USER[1], H)), (ux, 0))
    if box_a > 0:
        b = box_img(box_a, box_sc)
        c.paste(b, ((HELLO[1] - HELLO[0]) + 7, 0), b)
    return c

def layer(c, blur=0.0):
    """place scaled content inside the new pill; returns rgb (720x1280) and alpha."""
    w2, h2 = int(round(CW * S)), int(round(H * S))
    cs = c.resize((w2, h2), Image.LANCZOS)
    full = Image.new('RGB', (720, 1280), (255, 255, 255))
    full.paste(cs, (NX0 + (NPW - w2) // 2, OY0 + (H - h2) // 2))
    rgb = np.array(full).astype(np.float32)
    a = new_mask.copy()
    if blur > 0.3:
        rgb = cv2.GaussianBlur(rgb, (0, 0), blur); a = cv2.GaussianBlur(a, (0, 0), blur)
    return rgb, a

bg1 = load(1)
P_old = load(37)   # last fully opaque pill frame with "user" + emoji settled
Hello_src = load(9)

def entrance_alpha(f):
    # left pill margin over the brick (x 80..95): contrast against the empty frame
    reg = (slice(275, 340), slice(80, 96))
    num = (f[reg] - bg1[reg]).mean(); den = (255 - bg1[reg]).mean()
    return float(np.clip(num / den, 0, 1))

def lum(x): return x[..., 0] * 0.3 + x[..., 1] * 0.59 + x[..., 2] * 0.11
RY, RX = slice(OY0 + 4, OY1 - 4), slice(100, 630)
SRC = {k: load(k) for k in range(22, 38)}
EY, EX = slice(268, 348), slice(540, 642)
def emoji_match(f):
    o = lum(f[EY, EX]).ravel(); best = (37, -2)
    for k, g in SRC.items():
        c = np.corrcoef(o, lum(g[EY, EX]).ravel())[0, 1]
        if c > best[1]: best = (k, c)
    return best[0]

A_LIN = {38: 1.0, 39: 0.99, 40: 0.98, 41: 0.87, 42: 0.75, 43: 0.63, 44: 0.51, 45: 0.39, 46: 0.27, 47: 0.16, 48: 0.06, 49: 0.0}
def fit_exit(f, Pref):
    O = lum(f[RY, RX]).ravel()
    best = (0, 0, -1)
    for sg in (0, 1, 2, 3, 4, 5, 6, 8):
        Bf = cv2.GaussianBlur(Pref, (0, 0), sg) if sg else Pref
        B = lum(Bf[RY, RX]).ravel()
        c = np.corrcoef(O, B)[0, 1]
        if c > best[2]: best = (np.cov(O, B)[0, 1] / np.var(B), sg, c)
    return float(np.clip(best[0], 0, 1)), best[1], best[2]

def blurp(rgb, a, sg):
    pm = rgb * a[..., None]
    if sg > 0.3: pm = cv2.GaussianBlur(pm, (0, 0), sg); a = cv2.GaussianBlur(a, (0, 0), sg)
    return pm, a

_o44 = {}
def O44():
    if 'v' not in _o44: _o44['v'] = pill_frame(44, load(44))[0]
    return _o44['v']

def pill_frame(i, f):
    if i <= 9:
        a = entrance_alpha(f) if i < 9 else 1.0
        if a < 0.01: return f, 'in0'
        rgb, la = layer(content(Hello_src, 0), blur=6 * (1 - a))
        clean = f * (1 - old_mask[..., None]) + bg1 * old_mask[..., None]
        la = la * a
        return clean * (1 - la[..., None]) + rgb * la[..., None], 'in %.2f' % a
    if i <= 37:
        k = {18: (0.35, 0.9), 19: (0.65, 0.95), 20: (0.9, 0.99)}.get(i, (1.0 if i > 17 else 0.0, 1.0))
        rgb, la = layer(content(f, k[0], k[1]))
        return f * (1 - la[..., None]) + rgb * la[..., None], 'on'
    if i >= 45:
        if i >= 49: return f, 'out0'
        w = {45: 0.25, 46: 0.5, 47: 0.72, 48: 0.9}[i]
        o44 = O44()
        f49 = load(49)
        band = np.zeros((1280, 1, 1), np.float32); band[200:400] = 1
        band = cv2.GaussianBlur(band, (1, 31), 0) if False else band
        mix = (1 - w) * o44 + w * f49
        return f * (1 - band) + mix * band, 'xfade %.2f' % w
    k = emoji_match(f)
    Pref = SRC[k]
    a, sg, c = fit_exit(f, Pref)
    if i >= 44 or c < 0.9:
        a = A_LIN.get(i, 0.0)
        # blur: pick the one that leaves the least trace of the old text
        best = (1e9, 0)
        for sg2 in (0, 2, 3, 4, 5, 6, 8):
            Po, Ao = blurp(Pref, old_mask, sg2)
            X = np.clip((f - a * Po) / np.maximum(1 - a * Ao, 0.1)[..., None], 0, 255)
            r = abs(np.corrcoef(lum(X[RY, RX]).ravel(), lum(Pref[RY, RX]).ravel())[0, 1])
            if r < best[0]: best = (r, sg2)
        sg = best[1]
    if a < 0.015: return f, 'out0'
    rgb, la = layer(content(Pref, 1.0))
    Po, Ao = blurp(Pref, old_mask, sg)
    Pn, An = blurp(rgb, la, sg)
    X = np.clip((f - a * Po) / np.maximum(1 - a * Ao, 0.1)[..., None], 0, 255)
    out = f + a * (Pn - Po) - a * X * (An - Ao)[..., None]
    return out, 'out a%.2f s%d c%.2f e%d' % (a, sg, c, k)

# ------------------------------------------------------------------ logo
LREF = load(950)
LB = (70, 378, 650, 556)
refr = LREF[LB[1]:LB[3], LB[0]:LB[2]]
Lm = np.clip((255 - refr.min(2)) / 245, 0, 1)
LmC = refr - 255 * (1 - Lm[..., None])          # premultiplied old ink
mask_d = cv2.dilate((Lm > 0.03).astype(np.uint8), np.ones((7, 7)))
ring = (cv2.dilate((Lm > 0.05).astype(np.uint8), np.ones((15, 15))) > 0) & ~(mask_d > 0)

def build_logo():
    word = 'neurachat'
    size = 140
    while True:
        f = ImageFont.truetype(FONT_LOGO, size); b = f.getbbox(word)
        if b[2] - b[0] <= 500: break
        size -= 2
    W, Hh = LB[2] - LB[0], LB[3] - LB[1]
    im = Image.new('RGBA', (W * 4, Hh * 4), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f4 = ImageFont.truetype(FONT_LOGO, size * 4); b = f4.getbbox(word)
    xb = f4.getbbox('x')
    x = (W * 4 - (b[2] - b[0])) // 2 - b[0] + (361 - (LB[0] + LB[2]) / 2) * 4
    y = (472 - LB[1]) * 4 - (xb[1] + xb[3]) // 2
    d.text((x, y), word, font=f4, fill=(10, 10, 10, 255))
    nb = f4.getbbox('n'); dr = 11.5 * 4
    cx = x + nb[0] + (nb[2] - nb[0]) * 0.22; cy = y + xb[1] - dr * 1.9
    d.ellipse([cx - dr, cy - dr, cx + dr, cy + dr], fill=(134, 183, 63, 255))
    im = im.resize((W, Hh), Image.LANCZOS)
    arr = np.array(im).astype(np.float32)
    print('logo font', size)
    return arr[..., :3], arr[..., 3] / 255

NL_rgb, NL_a = build_logo()

LC = (361 - LB[0], 467 - LB[1])
F884 = load(884)
def xform(img, sc, sg):
    M = np.float32([[sc, 0, LC[0] * (1 - sc)], [0, sc, LC[1] * (1 - sc)]])
    out = cv2.warpAffine(img, M, (img.shape[1], img.shape[0]), flags=cv2.INTER_LINEAR)
    if sg > 0.3: out = cv2.GaussianBlur(out, (0, 0), sg)
    return out

def logo_frame(i, f):
    if i < 878: return f, None
    reg = f[LB[1]:LB[3], LB[0]:LB[2]]
    Ol = lum(reg)
    best = (-1, 1, 0)
    for sc in np.arange(0.84, 1.03, 0.02):
        for sg in (0, 1, 2, 3, 4):
            L = xform(Lm, sc, sg)
            c = -np.corrcoef(Ol.ravel(), L.ravel())[0, 1]
            if c > best[0]: best = (c, sc, sg)
    c, sc, sg = best
    L = xform(Lm, sc, sg); LC_ = xform(LmC, sc, sg)
    md = cv2.dilate((L > 0.03).astype(np.uint8), np.ones((7, 7)))
    rg = (cv2.dilate((L > 0.05).astype(np.uint8), np.ones((15, 15))) > 0) & ~(md > 0)
    Xl = Ol[rg].mean()
    a = float(np.clip(-np.cov(Ol[md > 0], L[md > 0])[0, 1] / np.var(L[md > 0]) / max(Xl - 10, 30), 0, 1))
    if i <= 897 and not (np.abs(reg[rg] - 255).mean() < 3):
        if i < 886: return f, 'l-'
        F = F884[LB[1]:LB[3], LB[0]:LB[2]]
        ok = rg & ((255 - F.min(2)) > 30)
        w = float(np.clip(np.median(((reg - F) / np.maximum(255 - F, 1)).mean(2)[ok]), 0, 1))
        X = (1 - w) * F + w * 255
        if c < 0.25: a = {886: 0.0, 887: 0.01, 888: 0.04, 889: 0.1}.get(i, a); sc, sg = 0.95, 0
        na = xform(NL_a, sc, sg) * a
        nr = xform(NL_rgb * NL_a[..., None], sc, sg) / np.maximum(xform(NL_a, sc, sg), 1e-3)[..., None]
        out = X * (1 - na[..., None]) + nr * na[..., None]
        # keep pixels far from the logo exactly as the source
        keep = 1 - cv2.GaussianBlur(cv2.dilate((xform(Lm, 1.0, 0) > 0.02).astype(np.float32) + (na > 0.02), np.ones((25, 25))).clip(0, 1), (0, 0), 6)
        out = reg * keep[..., None] + out * (1 - keep[..., None])
        g = f.copy(); g[LB[1]:LB[3], LB[0]:LB[2]] = out
        return g, 'lt a%.2f w%.2f' % (a, w)
    if a < 0.015 or c < 0.25: return f, 'l0 %.2f %.2f' % (a, c)
    white_bg = np.abs(reg[rg] - 255).mean() < 3 and sc > 0.99 and sg == 0
    if white_bg:
        X = reg.copy(); X[md > 0] = 255
    else:
        X = np.clip((reg - a * LC_) / np.maximum(1 - a * L, 1e-3)[..., None], 0, 255)
        bad = ((a * L) > 0.8).astype(np.uint8)
        if bad.any():
            X = cv2.inpaint(X.astype(np.uint8), cv2.dilate(bad, np.ones((3, 3))), 5, cv2.INPAINT_TELEA).astype(np.float32)
    na = xform(NL_a, sc, sg) * a
    nr = xform(NL_rgb * NL_a[..., None], sc, sg) / np.maximum(xform(NL_a, sc, sg), 1e-3)[..., None]
    out = X * (1 - na[..., None]) + nr * na[..., None]
    g = f.copy(); g[LB[1]:LB[3], LB[0]:LB[2]] = out
    return g, 'logo a%.2f c%.2f s%.2f b%d%s' % (a, c, sc, sg, ' w' if white_bg else '')

# ------------------------------------------------------------------ run
if __name__ == '__main__':
    test = [int(x) for x in sys.argv[1:]]
    frames = test or [i for i in range(1, N + 1) if i not in CUT]
    if not test:
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '720x1280', '-r', '30', '-i', '-',
                                '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', 'video_only.mp4'], stdin=subprocess.PIPE)
    for i in frames:
        f = load(i)
        f, s1 = pill_frame(i, f) if i <= 60 else (f, None)
        f, s2 = logo_frame(i, f)
        f = np.clip(f, 0, 255).astype(np.uint8)
        if test:
            Image.fromarray(f).save('t%04d.png' % i); print(i, s1, s2)
        else:
            if s1 or s2: print(i, s1, s2, flush=True)
            enc.stdin.write(f.tobytes())
    if not test:
        enc.stdin.close(); enc.wait()
