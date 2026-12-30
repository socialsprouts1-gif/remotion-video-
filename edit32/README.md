# edit32 — NeuraChat salon reel (9:16, Hinglish)

A story-style product reel in the format of the reference (toy 3D diorama world + WhatsApp UI + word-by-word captions),
built fully in code: Remotion + three.js. 1080×1920, 30 fps, ~81 s.

**Story:** Glow Studio's receptionist can't answer 200 chats → Priya messages at 11 pm → instant service list →
books a slot in chat → booking lands in the salon calendar → automatic reminder (no-shows gone) → tricky question goes
to the team inbox → UPI payment in chat → Diwali campaign to 1,240 customers with live stats → owner sees the
whole salon from home → brand + features → "Demo book karo" CTA.

Salon name, customers, prices and numbers are illustrative.

## Files
- `script_lines.txt` — the Hinglish voiceover, one line per scene (edit here, then rebuild the timeline).
- `scripts/make_timeline.py` — writes `src/timeline.json` (scene timing). Uses real per-line timing from
  `public/audio/voice_lines.json` when present, otherwise an estimate.
- `scripts/make_score.py` — synthesizes music + SFX to `public/audio/score.wav`, cues follow the timeline.
- `src/three/` — toy characters, salon and home sets. `src/shots.ts` — camera per scene.
- `src/overlays.tsx` — phone/UI per scene. `src/ui.tsx` — WhatsApp phone, bubbles, captions.

## Adding the voiceover
1. Put the MP3 at `public/audio/voice.mp3` and the per-line spans at `public/audio/voice_lines.json`
   (`[{"start": s, "end": s}, …]`, seconds from the start of the MP3, one per line of `script_lines.txt`).
2. `python3 scripts/make_timeline.py && python3 scripts/make_score.py` (the music drops under the voice).
3. Render.

## Render
```bash
npm install
npx remotion render Reel out/neurachat-salon-reel.mp4 --gl=angle
```
