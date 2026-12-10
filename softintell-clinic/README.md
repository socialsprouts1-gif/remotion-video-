# SoftIntellTech – clinic WhatsApp automation reel (9:16, 23.4 s, Hinglish VO)

Same pendulum kinetic-type format as `pendulum-promo/`, re-themed to softintelltech.com
(navy #071120, blue #0066FF, blue→cyan gradient, Manrope, WhatsApp green).

- All text, colours and the wordmark: `src/content.ts`
- Animation: `src/Main.tsx`
- Soundtrack: `python3 scripts/make_audio.py` → `public/audio/track.wav`
- Render: `npx remotion render src/index.ts Pendulum out/softintell-clinic-9x16.mp4`
- Voice-over: edit `vo` in `src/content.ts`, then `python3 scripts/build_vo.py <piper hi_IN-rohan-medium dir>` and `python3 scripts/make_audio.py` (video length follows the VO)
