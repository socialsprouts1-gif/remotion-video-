# Neura Chat × Claude — motion-principles edit (9:16, 33.4s)

Same script and Hinglish VO as `../neurachat-claude/`. This version uses the editing language
of an "animation principles" explainer: a dark green grid board, condensed neon-lime kinetic type,
a playing-card reveal for "4 steps", defocus-blur cuts, and one retro setup window per step on a
sky backdrop. The motion itself follows the classic principles (see `src/kit.tsx`):

- **Timing & spacing / slow in-slow out**: every move is eased; cuts land on VO words.
- **Anticipation**: words dip before they rise; the cursor slows before clicking.
- **Squash & stretch**: tool chips, the send button, and toggle knobs.
- **Follow-through**: windows land on a damped spring; cards overshoot into the fan.
- **Arcs**: the cursor and the pulled card travel on curves.
- **Staging**: one focal element per beat, everything else blurred or dimmed.
- **Secondary action**: the device bobs, clouds drift, cards sit behind the end title.
- **Exaggeration**: the "BAS!" stamp.

The connector URL only appears as blurred bars. The chat UI is drawn generically, and "Rahul" is a made-up contact.

```bash
python3 scripts/make_audio.py   # music + SFX + VO -> public/audio/track.wav
npm run render                  # out/neurachat-claude-motion-9x16.mp4
```
