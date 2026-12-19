# Neura Chat — "The lead that went cold"

50 s · 1080×1920 · 30 fps · no dialogue: editorial illustration, on-screen lines (Hinglish), a synthesised piano score and sound design.

Story: 9:47 PM, Meera asks about a 2BHK → Aarav is busy, 37 unread → days pass, a rival agent replies → Aarav answers on day 3, too late
("Leads khote nahi. Bhool jaate hain.") → rewind to 9:47 PM → this time Neura Chat's AI replies in 3 seconds, shares the brochure and books
the site visit → the lead moves through the CRM with automatic follow-ups → Aarav wakes up to "Visit booked" → keys handed over →
"Follow-ups aapki memory pe nahi, system pe chalne chahiye." → end card with "Comment FOLLOWUP".

People, businesses and numbers are fictional.

```bash
npm ci
python3 scripts/make_music.py && ffmpeg -y -i public/audio/music.wav -af loudnorm=I=-18:TP=-2 -b:a 192k public/audio/music.mp3
npx remotion render FollowUp out/neurachat-followup.mp4
```

- `src/config.ts`: palette, fonts, every scene's start time, keyword.
- `src/Scenes.tsx`: the 11 scenes (each a pure function of its frame, so the rewind replays them backwards). On-screen lines live here.
- `src/parts/People.tsx`: Aarav and Meera. `src/parts/Rooms.tsx`: living room and office. `src/parts/UI.tsx`: text lines, phone, chat, notifications, grain.
- `scripts/make_music.py`: the piano score, timed from `src/config.ts`. `src/SfxTrack.tsx`: sound effects.
