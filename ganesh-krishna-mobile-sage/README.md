# Krishna Mobile × NeuraChat — editorial "sage" cut

Same pitch, script, voice-over and timing as `../ganesh-krishna-mobile/`, redesigned in an
editorial cream / sage / olive style: soft beige circles, letter-spaced eyebrow labels,
two-line Poppins headlines with the second line in olive, line-art illustrations, white
bordered cards (the active card fills olive), and sentence subtitles in a dark rounded box.

| Scene | Eyebrow | Visual |
|---|---|---|
| 1 Hook | — FOR GANESH JI | line-art shop with KRISHNA MOBILE board + "Enquiries" phone with count badge |
| 2 Loss | — THE PROBLEM TODAY | tree: 1 retailer enquiry → You (pending) vs Dusra Wholesaler (replied) → Order lost |
| 3 Problems | — THE PROBLEM TODAY | 4 numbered problem cards (muted rust only in scenes 2–3) |
| 4 Benefits | — WHAT NEURACHAT DOES · 0N / 06 | 6 demos timed to the VO, big faded number, chips, progress segments |
| 5 Result | — THE RESULT | "What you get" checklist |
| 6 Price | — YOUR INVESTMENT | competitor bars (widths from config), ₹15,000 struck → ₹8,000/yr, 2 numbers ₹10,000 |
| 7 Why | — WHY NEURACHAT | 2×2 cards lit in sequence with the VO |
| 8 CTA | — LET'S START | dark olive end card, offer + deadline, WhatsApp pill |

## Edit
- Client, prices, script: `src/content.ts` (shared format with the graphite cut).
- Sage colours: `sage` in `src/content.ts`. Eyebrows / headlines / checklist: `sageCopy`.
- New VO: `python3 scripts/build_vo.py <piper-model-dir>` then `python3 scripts/make_audio.py`.

## Render
```bash
npm run render:all   # out/ganesh-krishna-mobile-sage-9x16.mp4 and -16x9.mp4
```
