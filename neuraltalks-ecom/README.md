# Neural Talks: WhatsApp automation for online stores

55 s vertical explainer (1080×1920, 30 fps) in a light, flat-illustration style: a customer at home, the store
owner at the desk, and an AI bot on WhatsApp, with step labels and word-by-word Hinglish captions.

- Voice: Kokoro `hm_omega` (Hindi), `scripts/make_voiceover.py` → `public/audio/voiceover.mp3` + `src/vo.json`.
  Edit a line there and re-run; scene timing follows the voice.
- Music: `scripts/make_music.py` (synthesised piano). SFX: `public/sfx`.
- Picture: `src/Stage.tsx` (layout + panels per step), `src/Art.tsx` (SVG illustrations), `src/Captions.tsx`.
- The Neural Talks mark in `Art.tsx` (`Mark`) is a placeholder; swap in the real logo when available.
- Product, price and order numbers in the panels are illustrative examples.

Render: `npx remotion render NeuralTalks out/neuraltalks-ecom.mp4`
