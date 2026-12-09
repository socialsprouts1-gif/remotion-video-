# Neuraxine Studio – pendulum reel (9:16, 21 s)

Kinetic-type reel: a pendulum ball wipes in a new line on every swing, the string snaps, a spotlight
reveals the promise, then a 3-step "how it works" and an end card.

- All text, colours and the handle: `src/content.ts`
- Animation: `src/Main.tsx` (timings in seconds)
- Soundtrack (synthesised, royalty-free): `python3 scripts/make_audio.py` → `public/audio/track.wav`
- Render: `npx remotion render src/index.ts Pendulum out/neuraxine-pendulum-9x16.mp4`
