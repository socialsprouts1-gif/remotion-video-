# Neural Talks: bulk WhatsApp marketing, the safe way

56 s vertical explainer (1080×1920, 30 fps), same flat-illustration style as `neuraltalks-ecom`. It teaches the
compliant route: official WhatsApp Business API, opt-in contacts only, Meta-approved templates. It shows why
blasting from a personal number gets the number banned.

Flow: hook (1 message → 5,000 phones) → the scene (Diwali sale, 5,000 numbers) → problem (manual is slow,
personal-number spam = BANNED) → the right way → 5 steps (opt-in list, personalised template, one-click send,
live tracking, AI replies) → result → comment "BULK" + follow.

- Voice: Kokoro `hm_omega`, `scripts/make_voiceover.py` → `public/audio/voiceover.mp3` + `src/vo.json`.
- Picture: `src/Stage.tsx`, `src/Art.tsx` (adds `AudienceCard`), `src/Captions.tsx`.
- Dashboard and contact numbers are labelled examples. The Neural Talks mark is a placeholder.

Render: `npx remotion render NeuralTalksBulk out/neuraltalks-bulk.mp4`
