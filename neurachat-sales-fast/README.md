# NeuraChat: WhatsApp sales automation, fast cut (9:16, ~57s)

This is the English-text version of `neurachat-sales-hi`, retimed to run about 22% faster. It has no voice-over and no captions: the track is music and UI sound effects only, mixed with headroom so a voice-over can be laid on top. `VO_SCRIPT.md` has the Hinglish lines with the time each one starts.

The builder scene follows the real NeuraChat chatbot panel.

```bash
python3 scripts/make_timeline.py   # rescale timing (SPEED in the script)
python3 scripts/make_audio.py
npx remotion render src/index.ts Sales out/neurachat-sales-fast-9x16.mp4
```
