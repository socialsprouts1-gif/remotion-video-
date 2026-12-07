# Quotation explainer – Mr. Pramod Vishwakarma (Dal Mill Machinery)

Remotion (React + TypeScript). 1080×1920 and 1920×1080, 30 fps, ~109 s.

## Edit wording / prices
Everything (headlines, cards, prices, notes, VO script, subtitles) is in `src/content.ts`.

## Voice-over
- Generated TTS: `public/audio/vo/<scene>.wav` (one file per scene) + `public/audio/voiceover-full.wav` for listening.
- Re-generate after editing the script: `npm run vo -- <piper hi_IN-rohan-medium model dir>` then `npm run music`.
- **Use your own recording:** record each scene's lines (the `say` text in content.ts), save as
  `public/audio/vo/hook.wav, problem.wav, solution.wav, audience.wav, services.wav, results.wav, investment.wav, cta.wav`,
  then run `npm run timing`. Scene lengths, subtitles and the music follow the new audio.

## Background music
`public/audio/music.wav` (synthesised, royalty-free). Volume: `audioSettings.musicVolume` in content.ts.

## Render
```
npm run render:9x16   # out/quotation-explainer-9x16.mp4
npm run render:16x9   # out/quotation-explainer-16x9.mp4
```
Compositions: `Quotation-9x16`, `Quotation-16x9` (full film) and `Scene1-Hook-9x16` … `Scene8-Cta-16x9` (one per scene).
Stills for review: `OUT=out/s9 node scripts/stills.mjs <frames>` (`COMP=Quotation-16x9` for landscape).
