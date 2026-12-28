# Darken + slightly mute the background only (subject untouched), using the person mattes.
# python3 darken_bg.py src_hi.mp4 fg_dir out.mp4 [amount]
import subprocess, sys, numpy as np, cv2
src, fgd, out = sys.argv[1:4]; amt = float(sys.argv[4]) if len(sys.argv) > 4 else 0.26
W, H = 1620, 2880
rd = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
wr = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                       '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-g', '15', out], stdin=subprocess.PIPE)
i = 0
while True:
    b = rd.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)
    m = cv2.imread(f'{fgd}/f{i:04d}.webp', cv2.IMREAD_UNCHANGED)
    a = cv2.resize(m[:, :, 3], (W, H), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255
    a = cv2.GaussianBlur(a, (0, 0), 6)[..., None]
    lum = f @ np.array([0.299, 0.587, 0.114], np.float32)
    bg = (f * 0.85 + lum[..., None] * 0.15) * (1 - amt)          # 15% less saturated, darker
    o = f * a + bg * (1 - a)
    wr.stdin.write(np.clip(o, 0, 255).astype(np.uint8).tobytes())
    i += 1
    if i % 100 == 0: print(i, flush=True)
wr.stdin.close(); wr.wait(); print('frames', i)
