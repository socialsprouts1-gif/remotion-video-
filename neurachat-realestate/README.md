# Neura Chat for real estate — "Leads aa rahi hain, deals nahi"

A 59s vertical (1080×1920, 30fps) motion-graphics reel with a Hinglish narrator and word-by-word captions.

**Story:** Skyline Realty (fictional) spends on ads and gets 50 leads a day, but most are never called, an 11 PM price question gets answered at 2 PM next day (three other builders replied first), and half the site visits don't show up. Then Neura Chat: instant WhatsApp reply with price, brochure and floor plan, budget/BHK qualification and a HOT LEAD tag, site visit booked with location and two reminders, weekly auto follow-ups for not-ready leads, a lead pipeline, and site visits climbing. CTA: comment "PROPERTY".

- Voice: `scripts/make_voiceover.py` (Kokoro, free TTS) writes `public/audio/voiceover.mp3` and `src/vo.json`; scene windows in `src/config.ts` follow it.
- Scenes: `src/Scenes.tsx` · captions: `src/Captions.tsx` · music: `scripts/make_music.py`
- Render: `npx remotion render RealEstate out/neurachat-realestate.mp4`
