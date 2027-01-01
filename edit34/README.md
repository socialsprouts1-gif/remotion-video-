# edit34 — NeuraChat business reel: clinic, real estate, boutique first (9:16, Hinglish)

A story-style product reel in the format of the reference (toy 3D diorama world + WhatsApp UI + word-by-word captions),
built fully in code: Remotion + three.js. 1080×1920, 30 fps, ~85 s.

**Story:** a toy town block of five shops buried in WhatsApp chats → boutique (photo, size, price, payment link) →
café (menu, order, live status) → clinic/salon (book + automatic reminder) → coaching/real estate (AI qualifies ad
leads, auto follow-ups) → team inbox → offer campaign to 5,400 customers with live stats → Shopify / Google Sheets /
Zapier / n8n connections → owner sees the whole business from home (town on a phone) → brand + features → CTA.

Shop names, customers, prices and numbers are illustrative. `node_modules` is a symlink to `../edit32/node_modules`; run `npm install` for a standalone copy.

## Files
- `script_lines.txt` — the Hinglish voiceover, one line per scene (edit here, then rebuild the timeline).
- `scripts/make_timeline.py` — writes `src/timeline.json` (scene timing). Uses real per-line timing from
  `public/audio/voice_lines.json` when present, otherwise an estimate.
- `scripts/make_score.py` — synthesizes music + SFX to `public/audio/score.wav`, cues follow the timeline.
- `src/three/` — toy characters, the town (`town.tsx`) and the home set. `src/shots.ts` — camera per scene.
- `src/overlays.tsx` — phone/UI per scene. `src/ui.tsx` — WhatsApp phone, bubbles, captions.

## Adding the voiceover
1. Put the MP3 at `public/audio/voice.mp3` and the per-line spans at `public/audio/voice_lines.json`
   (`[{"start": s, "end": s}, …]`, seconds from the start of the MP3, one per line of `script_lines.txt`).
2. `python3 scripts/make_timeline.py && python3 scripts/make_score.py` (the music drops under the voice).
3. Render.

## Render
```bash
npm install
npx remotion render Reel out/neurachat-business-reel.mp4 --gl=angle
```
