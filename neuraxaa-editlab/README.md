# Neuraxaa — The Scroll-Stop Edit Lab, Ep.01

Premium motion-graphics reel (1080×1920, 30 fps, ~45 s) with English voiceover and word captions.

Scenes (all timed to the voice in `src/vo.json`): hook (timeline stamped USELESS) · truth (transitions / sound design / animations struck out) · frame (filmstrip freezes on ONE frame, decision timer) · problem (6h 40m vs 5 min, 80×) · solution (build frame 001: visual → statement → question) · demo (A/B: skipped vs watched) · CTA (Episode 01 title card, follow, comment).

```bash
~/.cache/kokoro/venv/bin/python scripts/make_voiceover.py   # voice + src/vo.json
~/.cache/kokoro/venv/bin/python scripts/make_music.py       # music bed (then loudnorm to mp3)
npx remotion render EditLab out/neuraxaa-editlab.mp4
```

Final render: `renders/neuraxaa-editlab.mp4`.
