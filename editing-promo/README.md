# Editing agency promo (portfolio piece)

Remotion (React + TypeScript). 30 fps, ~59 s. Renders: 9:16 (main), 1:1, 16:9.

## Edit text, agency details, colours
Everything is in `src/content.ts`: agency name, handle, phone, accent colour, revision line, headlines, VO script, footage slots.

## Real footage
Drop clips/stills into `public/footage/`, point the slot's `src` at it in `content.ts`, set `placeholder: false`.

## Voice-over
- Generated TTS (Piper, Hindi): `public/audio/vo/<scene>.wav` + `public/audio/voiceover-full.wav`.
- Re-generate after editing lines: `npm run vo -- <piper hi_IN-rohan-medium model dir>` then `npm run audio`.
- **Your own recording:** record each scene's `say` lines, save as `hook.wav, problem.wav, services.wav, benefits.wav,
  capabilities.wav, revisions.wav, cta.wav` in `public/audio/vo/` (process.wav is silence), then `npm run timing`.
  Scene lengths and the word-by-word captions follow your audio.

## Music + SFX
Synthesised, royalty-free: `public/audio/music.wav`, `public/audio/sfx/*.wav` (`npm run audio`). Levels: `audioSettings` in content.ts.

## Render
```
npm run render:9x16   # out/editing-promo-9x16.mp4
npm run render:1x1    # out/editing-promo-1x1.mp4
npm run render:16x9   # out/editing-promo-16x9.mp4
```
Compositions: `Promo-9x16|1x1|16x9` (full film, 7 different transitions) and `Scene1-Hook-9x16` … `Scene8-Cta-16x9`.
9:16 keeps the top 250 px and bottom 350 px clear for the Instagram UI.
