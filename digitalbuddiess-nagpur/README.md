# Digital Buddiess — Nagpur (motion-graphics reel)

1080×1920, 30 fps, ~41 s. Hinglish narrator (Kokoro TTS) with word captions, advanced motion graphics
(virtual camera, 3-D cards/map/tunnel, glitch/zoom/whip/iris transitions, impact hits, particles).

Scenes (timed to the voice in `src/vo.json`): hook (Nagpur map, 90%, 9/10 storefronts flip to GALTI) · poster
(posters slam into a phone grid) · reach (reach rockets, clients stay 0) · trust (STORY → TRUST → CLIENT chain) ·
brand (DB mark reveal) · proof (6+ saal, 100+ brands tunnel) · services (ads ✗ → branding, performance, AI 10x) ·
problem (product ✓, presentation ✗) · CTA (profile card + Follow).

The logo (`DMark` / `Lockup` / `Avatar` in `src/Scenes.tsx`) is redrawn as SVG from the brand's Instagram profile, in brand orange `#F26A2E`. The end card uses only real profile facts (handle, bio, 6+ Years | 100+ Brands, services). No testimonials or client numbers are invented; add a testimonial scene only from real client quotes.

```bash
~/.cache/kokoro/venv/bin/python scripts/make_voiceover.py
~/.cache/kokoro/venv/bin/python scripts/make_music.py   # then loudnorm to public/audio/music.mp3
npx remotion render DigitalBuddiess out/digitalbuddiess-nagpur.mp4
```
