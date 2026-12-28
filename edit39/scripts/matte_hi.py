# High-quality person cut-out at 1620x2880 with RVM only (no sofa pickup), decontaminated edge colours,
# stray-blob removal. Writes fNNNN.webp (RGBA). Usage: matte_hi.py src.mp4 outdir f0 f1
import subprocess, sys, numpy as np, onnxruntime as ort, cv2
src, out, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
W, H = 1620, 2880
p = subprocess.Popen(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
so = ort.SessionOptions(); so.intra_op_num_threads = 4
rvm = ort.InferenceSession('/tmp/claude-0/s/494190724065/scratchpad/models/rvm.onnx', so, providers=['CPUExecutionProvider'])
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
dr = np.array([0.2], np.float32)
for i in range(f1):
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    x = (rgb.astype(np.float32) / 255).transpose(2, 0, 1)[None]
    fgr, pha, *rec = rvm.run(None, {'src': x, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': dr})
    if i < f0: continue
    a = np.clip(pha[0, 0], 0, 1)
    # keep only the person blob (drops sofa / cushion specks)
    m = (a > 0.3).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 2:
        keep = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        big = (lab == keep).astype(np.uint8)
        big = cv2.dilate(big, np.ones((25, 25), np.uint8))
        a = a * big
    a[a < 0.03] = 0
    # slight edge tighten so no wall colour rides on the outline
    a = np.clip((a - 0.06) / 0.9, 0, 1)
    f = np.clip(fgr[0].transpose(1, 2, 0), 0, 1)
    core = np.clip((a - 0.9) / 0.08, 0, 1)[..., None]       # solid interior: exact source pixels
    col = rgb / 255 * core + f * (1 - core)                   # edge band: decontaminated colour
    o = np.dstack([(col * 255).astype(np.uint8), (a * 255).astype(np.uint8)])
    cv2.imwrite(f'{out}/f{i:04d}.webp', cv2.cvtColor(o, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 92])
    if i % 50 == 0: print(i, flush=True)
