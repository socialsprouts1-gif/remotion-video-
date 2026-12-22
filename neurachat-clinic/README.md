# Neura Chat for clinics — "Kami hai system ki"

A 57s vertical (1080×1920, 30fps) motion-graphics reel with a Hinglish narrator and word-by-word captions.

**Story:** Smile Care Dental (fictional) has plenty of patients but no system: the reception phone never stops, a 10 PM WhatsApp goes unanswered and the patient books elsewhere, and booked patients don't show up. Then Neura Chat: WhatsApp AI booking in two seconds (even at night), reminders a day and two hours before with one-tap confirm, a six-month check-up follow-up, the patient's history in the CRM, and a full week. CTA: comment "CLINIC".

- Voice: `scripts/make_voiceover.py` (Kokoro, free TTS) writes `public/audio/voiceover.mp3` and `src/vo.json`; scene windows in `src/config.ts` come from it, so editing a line re-times the video.
- Scenes: `src/Scenes.tsx` · captions: `src/Captions.tsx` · doctor: `src/parts/People.tsx`
- Music is synthesised from the same timing (`scripts/make_music.py`).
- Render: `npx remotion render Clinic out/neurachat-clinic.mp4`
