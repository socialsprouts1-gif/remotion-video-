# Raju ki chhooti train — Neuraxine (1-minute cartoon)

A 62-second, 1080×1920 story reel for Neuraxine, built for free with Remotion (2D vector cartoon, no paid AI video).

Raju reaches the station early. The train is 30 minutes late, so he goes for nashta, loses track of time and misses it. He calls ten travel agencies and none of them answers. Then a WhatsApp reply arrives from "Safar Travels": a taxi comes in 10 minutes, and the driver says nobody is in the office. So who replied? Neuraxine.

- **Render:** `renders/raju-neuraxine.mp4`
- **Voiceover only:** `renders/raju-neuraxine-voiceover.mp3`
- **Full direction (3D version, 21 scenes):** `ANIMATION_DIRECTION.md`

## Cast (all original)
- **Raju:** mustard hoodie, springy cowlick, teal engine patch, red laces.
- **Pappu:** nashta stall owner.
- **Ghanshyam ji, Vicky, Bunty:** the three agents who don't pick up.
- **Gurmeet Paaji:** the taxi driver.

## Scenes (timed from the voice)
| # | Scene | What happens |
|---|---|---|
| 1 | station | Walk-in, departure board on time |
| 2 | announce | Board flips to "30 MIN LATE" |
| 3 | stall | Samosa toss at Pappu Nashta |
| 4 | clock | Time-lapse, then a 3:28 shock zoom |
| 5 | missed | Raju runs, the train leaves |
| 6 | calls | Split screens (asleep, busy, battery 0%), then a 10-call grid of red X's |
| 7 | ping | Rainy bench, the phone glows: TING! |
| 8 | chat | Chat bubbles, "replied in 2 sec", live location |
| 9 | taxi | Taxi arrives in 10 min, back-seat compliment |
| 10 | twist | "Office mein koi nahi", empty-office flash with the cat |
| 11 | reveal | ? becomes the Neuraxine logo |
| 12 | cta | Busy / driving / sleeping, customer still gets a reply; CTA card |

## Rebuild
```bash
~/.cache/kokoro/venv/bin/python scripts/make_voiceover.py   # voice + src/vo.json
~/.cache/kokoro/venv/bin/python scripts/make_music.py        # music (then convert to public/audio/music.mp3)
npx remotion render RajuNeuraxine out/raju-neuraxine.mp4
```

The CTA uses `neuraxine.com` and `@neuraxine`. Change them in `src/config.ts` (`BRAND`).
