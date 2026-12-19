# NeuraChat personalised sales video (Remotion template)

One client per render. Current client: **Ganesh ji, Krishna Mobile**.

## Make a video for a new client
1. Edit `src/content.ts` only:
   - client name / shop / board text
   - script lines (`say` = captions, `tts` = Devanagari for the voice; keep the SAME number of words in both)
   - competitor names and prices (`showCompetitorNames: false` shows Platform A / B / C)
   - our price, struck-through price, 2-number price
   - offer deadline, contact details
   - demo chat names
2. Run, in order:
   ```bash
   npm install
   npm run content      # checks say/tts word counts
   npm run vo           # voice + src/timing.json (scene lengths follow the voice)
   node scripts/export-cues.mjs && npm run audio   # music + SFX timed to the voice
   npm run stills       # out/stills/*.png  → check before rendering
   npm run render       # out/<client>-<shop>-9x16.mp4 and -16x9.mp4
   ```

## Use your own voice recording
Record one WAV per scene and save them as `public/audio/vo/<scene>.wav`. The scene names are hook, fearLoss, fearProblems, benefits, result, price, why and cta. Then run `python3 scripts/make_vo.py --engine files` and the rest of the steps above. Scene timing and captions re-time automatically.

Voice engines (`voice.engine` in content.ts): `edge` (Microsoft hi-IN-MadhurNeural, free), `elevenlabs` (needs an API key for api.elevenlabs.io), `files` (your recordings), `estimate` (silent, for layout work).

## Structure
- `src/content.ts`: everything editable
- `src/cues.ts`: every animation and SFX beat, derived from the word timings
- `src/scenes/*`: the 8 scenes. Each is also its own composition (S1-Hook … S8-CTA) in Remotion Studio (`npm run studio`)
- `src/Main.tsx`: the main sequence, with a red glitch into the fear scenes, a lime wipe at the turn, and light sweeps after that
- `scripts/make_audio.py`: synthesised music (tense pulse → upbeat build → punchy CTA, ducked under the voice) and SFX
- Bar widths = price / highest price × 640 px, straight from the config.
