# 5 Tasks to Automate: listicle reel (Neuraxine)

A 9:16, roughly 55 s Remotion reel. The voice is Hindi TTS, captions are word-by-word, and the music and SFX are synthesised and cued to the words.

Edit `src/content.ts` (script, card titles, demo text, voice speed), then run:
```bash
node scripts/export-content.mjs
python3 scripts/make_vo.py        # or: --engine files  (your recordings in public/audio/vo/<scene>.wav)
node scripts/export-cues.mjs && python3 scripts/make_audio.py
node scripts/stills.mjs --portrait-only
node scripts/render.mjs          # out/five-tasks-to-automate-9x16.mp4
```
`node_modules` is a symlink to `../neurachat-pitch/node_modules`. Run `npm install` in `neurachat-pitch` first, or here instead.
