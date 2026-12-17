# NeuraChat: WhatsApp sales automation, Hindi (9:16, ~72s)

The Hindi version of `neurachat-sales/`. The voice-over is Hindi, read by Piper's hi_IN-priyamvada (female) voice from the Devanagari `tts` lines in `scripts/script.json`. The captions and on-screen copy are in Hinglish (roman script).

The builder scene follows the real NeuraChat panel:
- the dark "Neura Chat · Business Inbox" sidebar
- the "Add a step" library
- the white node cards (On Message, Send Button Message, Ask Question with "Save answer as", Send Text Message)
- the Draft/Live toggle and the green Save button

The store, customers and bot are made up.

Rebuild:
```bash
python3 scripts/build_vo.py <dir>/vits-piper-hi_IN-priyamvada-medium
python3 scripts/make_audio.py
npx remotion render src/index.ts Sales out/neurachat-sales-hi-9x16.mp4
```
