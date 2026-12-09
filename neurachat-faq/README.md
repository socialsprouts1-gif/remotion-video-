# Neura Chat — "Same sawaal, 200 baar"

A 50.8s vertical (1080×1920, 30fps) wordless motion-graphics story for Neura Chat: music, sound and on-screen text only.

**Story:** Riya runs an online boutique (fictional). 248 messages by 9 AM, all the same questions (Price? COD? Size?), copy-pasted all day, 4 hours lost, and the real buyer sinks in the flood. Then Neura Chat: an AI scan answers every question, the real buyer rises out as a HOT LEAD, moves across the built-in CRM board to PAID, and Riya just watches orders come in. CTA: comment "AI".

- Scene timing: `src/config.ts` · scenes: `src/Scenes.tsx` · boutique set: `src/parts/Boutique.tsx` · Riya: `src/parts/People.tsx`
- Music is synthesised from the scene times (`scripts/make_music.py`), SFX in `public/sfx`.
- Render: `npx remotion render FAQ out/neurachat-faq.mp4`
