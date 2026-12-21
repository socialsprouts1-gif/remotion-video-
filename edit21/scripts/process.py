#!/usr/bin/env python3
"""Picture prep for IMG_4619 (seated café indoor talking head, 4K 9:16 → 1440x2560 plates; head track in 1080x1920 space).
- public/clips/main.mp4   : natural, lightly graded plate; the wall is softened just enough for type to read.
- public/clips/person.webm: her alone with alpha, for words that sit BEHIND her (as in the reference).
- work/head.json          : per-frame head centre (from the matte), so punch-ins stay on her face.
- public/audio/voice.wav  : her voice only (48 kHz), cleaned up lightly. No SFX, by request."""
import json, os, subprocess, sys
import numpy as np, cv2, mediapipe as mp
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-data/uploads/e24f07e8-ddf0-4d0a-b231-3dab192ce869/IMG_4619.mp4"
W, H, FPS = 1440, 2560, 30
COMP = 1080 / W  # head track is written in composition (1080x1920) space
V = mp.tasks.vision
seg = V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(
    base_options=mp.tasks.BaseOptions(model_asset_path=os.path.join(ROOT, "work", "selfie_segmenter.tflite")),
    running_mode=V.RunningMode.VIDEO, output_confidence_masks=True))
face = V.FaceDetector.create_from_options(V.FaceDetectorOptions(
    base_options=mp.tasks.BaseOptions(model_asset_path=os.path.join(ROOT, "work", "face.tflite")),
    running_mode=V.RunningMode.VIDEO, min_detection_confidence=0.5))
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-vf", f"scale={W}:{H}:flags=lanczos,fps={FPS}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
comp = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                         "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p", "-color_primaries", "bt709",
                         "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart", os.path.join(ROOT, "public", "clips", "main.mp4")], stdin=subprocess.PIPE)
alpha = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "12M", "-deadline", "realtime", "-cpu-used", "8", "-row-mt", "1", "-auto-alt-ref", "0",
                          os.path.join(ROOT, "public", "clips", "person.webm")], stdin=subprocess.PIPE)
# gentle, natural grade: tiny contrast, a touch less orange cast from the bulbs
lut = np.clip((np.arange(256) / 255.0 - 0.5) * 1.06 + 0.5, 0, 1) * 255
lut = lut.astype(np.uint8)
prev, head, i = None, [], 0
ys = np.arange(H)[:, None].astype(np.float32)
xs = np.arange(W)[None, :].astype(np.float32)
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    rgb = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
    r = seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb), int(i * 1000 / FPS))
    m = cv2.resize(r.confidence_masks[0].numpy_view(), (W, H), interpolation=cv2.INTER_LINEAR)
    m = prev * 0.4 + m * 0.6 if prev is not None else m
    prev = m
    a = cv2.GaussianBlur(np.clip((m - 0.35) / 0.35, 0, 1), (0, 0), 2.2)
    # head centre from the face detector (hands above her head don't pull it); hold last value on a miss
    small = cv2.resize(rgb, (W // 2, H // 2))
    fd = face.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=small), int(i * 1000 / FPS))
    if fd.detections:
        b = max(fd.detections, key=lambda d: d.bounding_box.width).bounding_box
        hx = (b.origin_x + b.width / 2) * 2
        hy = (b.origin_y + b.height / 2) * 2
        head.append([hx * COMP, hy * COMP])
    else:
        head.append(head[-1] if head else [540, 600])
    f = cv2.LUT(fr, lut).astype(np.float32)
    f[..., 0] *= 1.015; f[..., 2] *= 0.985          # BGR: hair-thin warm-cast correction
    bg = cv2.GaussianBlur(f, (0, 0), 7)              # soften the wall a little (lens-like), keep it real
    bg = bg * 0.9                                    # and sit it a touch lower so type pops
    k = a[..., None]
    out = f * k + bg * (1 - k)
    comp.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
    pr = cv2.cvtColor(np.clip(f, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)
    alpha.stdin.write(np.dstack([pr, (a * 255).astype(np.uint8)]).tobytes())
    i += 1
comp.stdin.close(); alpha.stdin.close(); comp.wait(); alpha.wait()
# smooth the head track (handheld jitter) with a 0.6 s moving average
h = np.array(head)
k = 15
hs = np.array([h[max(0, j - k):j + k + 1].mean(axis=0) for j in range(len(h))])
json.dump({"fps": FPS, "frames": i, "head": hs.round(1).tolist()}, open(os.path.join(ROOT, "work", "head.json"), "w"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-vn", "-ac", "1", "-ar", "48000",
                "-af", "highpass=f=80,afftdn=nf=-28,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120",
                os.path.join(ROOT, "public", "audio", "voice.wav")], check=True)
print(i, "frames")
