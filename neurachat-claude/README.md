# neurachat-claude — "Neura Chat, ab Claude ke andar" (9:16, ~33s)

Neura Chat × Claude connector reel: dark intro → "4 simple steps" → copy link → add custom connector → choose access + Allow (confetti, "Connected") → switch it on and send a message → end card with CTA.

- Copy, timings, VO lines: `src/content.ts` (scene starts in `S`)
- Hinglish VO (Piper hi_IN-rohan-medium): `python3 scripts/build_vo.py <model dir>` → `public/audio/vo/*`, `src/vo.json`
- Music + SFX + VO mix: `python3 scripts/make_audio.py` → `public/audio/track.wav`
- Render: `npx remotion render src/index.ts NeuraClaude out/neurachat-claude-9x16.mp4 --browser-executable=<chrome-headless-shell>`

The connector URL is always blurred, and no email is shown. The Claude UI is drawn generically. The tool names in step 3 and step 4 are the real Neura Chat connector tools.
