# NeuraChat personalised sales video: Ganesh ji / Krishna Mobile

A reusable Remotion template for a conversion video pitched at one client. The structure is: personal hook → fear → benefits → result → price comparison → why us → urgency + CTA.

| Output | |
|---|---|
| `out/ganesh-krishna-mobile-9x16.mp4` | 1080×1920, 30 fps, ~74 s (WhatsApp) |
| `out/ganesh-krishna-mobile-16x9.mp4` | 1920×1080 cut, same timeline |
| `out/stills/Scene*.png` | one review still per scene |
| `public/audio/voiceover.wav` | the whole voice-over on its own track |
| `public/audio/bed.wav` | music + SFX, already ducked under the VO |

## Make a video for another client
1. Edit **`src/content.ts`**. Everything lives there: client and shop name, script lines (`say` for captions with `*highlights*`, `tts` for the voice), competitor names and prices, the `showCompetitorNames` toggle, our prices, the struck-through price, the offer deadline and contact details.
2. `python3 scripts/build_vo.py <piper-model-dir>` synthesises the VO and re-times every scene to it (writes `src/timeline.json`).
3. `python3 scripts/make_audio.py` rebuilds the music + SFX bed on the new timing.
4. `npm run render:all` (add `--browser-executable=...` if needed).

The `tts` field is what gets spoken. With the Hindi Piper voice, Devanagari reads best, so update it along with `say`. For example, the client name appears inside `tts` as "गणेश जी".

## Use your own voice recording
Record each line separately and save it as `public/audio/vo/s<scene>_l<line>.wav` (0-based, e.g. `s0_l0.wav`, `s0_l1.wav`, …). Then run:

```bash
python3 scripts/build_vo.py --measure
```

```bash
python3 scripts/make_audio.py
```

This keeps your files, re-times the scenes, captions and SFX to them, and rebuilds `voiceover.wav`. To swap the VO without re-timing, replace `public/audio/voiceover.wav` with a recording that keeps the same timing.

## TTS
The VO is generated offline with Piper (`hi_IN-rohan-medium`), because no ElevenLabs key is configured in this environment. With a key, generate each line with ElevenLabs Multilingual v2 (it reads Roman Hinglish directly), drop the files in as above and run `--measure`.

## Compositions
- `Main-9x16`, `Main-16x9`: the full video.
- `Scenes/Scene1-hook` … `Scene8-cta`: one composition per scene (9:16, with that scene's VO lines).

## Notes
- Bar widths in the price chart are `560px × price / highest price`, read from the config.
- Red (`#E5484D`) is only used in the fear scenes (2 and 3) and for the strike line on the ₹15,000 tag in the price scene, as the brief asked.
- 9:16 safe areas: nothing is placed in the top 250 px or the bottom 350 px.
- The chat mockups use made-up retailers and messages.
