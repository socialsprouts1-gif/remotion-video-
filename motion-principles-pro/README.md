# Motion Principles — Pro cut

The premium dark version of `motion-principles/`. It uses the same script, voice-over, timeline and audio mix (`public/audio/track.wav`).

What's new in this cut:
- **Near-black cinematic look.** Drifting light orbs change hue per principle, with film grain and a vignette.
- **Zoom-through transitions.** The outgoing scene scales up and blurs out while the incoming one focuses in, and a light streak sweeps across each cut.
- **Kinetic type.** Each character rises, rotates and blurs into focus. Key words use a gradient with a glow. A giant outlined index number sits behind each title.
- **Glass stage and graph HUD.** Glowing value/time curves are drawn as the scene starts, with a live playhead.
- **Captions.** Words blur in one by one, and highlight words get the gradient.
- **Intro scenes.** The orb leaves a glowing trail, the "linear" scene is deliberately stepped and grey, "principles" lands with a speed-line burst, there is a 13-node ring counter with a marquee of the principle names, and the outro ends with an orb hop and a particle burst.

Render:
```bash
npx remotion render src/index.ts Principles out/motion-principles-pro-9x16.mp4
```
