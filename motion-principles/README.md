# 13 Animation Principles — Swiss "graph editor" edit (9:16, 79s)

Same script as the reference "13 animation principles" video, transcribed from its audio and re-voiced with
Piper `en_US-ryan-high`. New editing style: off-white paper, ink black, one signal orange; huge
tight Inter titles that slide up word by word; a `PRINCIPLE 07 / 13` counter with progress ticks; an
orange slab wipe on every cut; and for each principle a live demo of that principle with its motion curve
drawn in a graph-editor panel underneath, with a playhead.

- Script: `scripts/script.json` (one line per scene)
- VO + timing: `python3 scripts/build_vo.py <piper en_US-ryan-high dir>` → `src/timeline.json`, `public/audio/vo/`
- Music + SFX + VO mix: `python3 scripts/make_audio.py` → `public/audio/track.wav`
- Demos and their curves: `src/scenes/Demos.tsx`
- Render: `npm run render` → `out/motion-principles-9x16.mp4`
