# NeuraChat: WhatsApp sales automation (9:16, ~67s)

An explainer for NeuraChat in a premium dark cinematic style. The story follows a customer from first message to paid order, shows how to build that flow, and ends on the leads dashboard.

The structure follows a reference ad: a chat demo, then an architecture view, then the build steps, the dashboard and a CTA. All visuals are original NeuraChat designs, and the store (Velour Perfumes) and its customers are made up.

## Pipeline
- `scripts/script.json`: the VO lines (`*stars*` mark highlight words in captions).
- `scripts/build_vo.py <piper-voice-dir>`: renders the VO with Piper (en_US-lessac-high, female) and writes `src/timeline.json`.
- `src/events.json`: named on-screen moments (messages, taps, drops, deploy), shared by the visuals and the sound design.
- `scripts/make_audio.py`: synthesises the music and UI foley timed to events.json, then mixes in the VO and writes `public/audio/track.wav`.

To swap in another voice, re-run `build_vo.py`, then `make_audio.py`, then render. All timings follow the new VO.

## Scenes
1. **Hook:** "Your WhatsApp can sell for you."
2. **Live chat on a 3D phone:** product card, "Yes, buy now" tap, name, location pin, payment sheet, confirmation.
3. **Architecture:** Customer, then WhatsApp Cloud API, then NeuraChat, shown running 24/7.
4. **Login:** at neurachat.in.
5. **Flow builder:** drag blocks in, connect them, Deploy, then the "Live" state.
6. **Leads dashboard:** counters, rows, order drawer, CSV export.
7. **No coding / no manual follow-ups:** drag-and-drop beat.
8. **End card and CTA.**

```bash
npx remotion render src/index.ts Sales out/neurachat-sales-9x16.mp4
```
