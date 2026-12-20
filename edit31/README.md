# edit31: NeuraChat product demo film

A 91-second, 16:9 (1920 × 1080, 30 fps) product demo for NeuraChat, built in Remotion.
It follows the style of a supplied reference: warm off-white paper, a soft green glow, product UI rebuilt as clean cards next to a WhatsApp phone, caps section titles with a drawing underline, and blur-in transitions.
Every feature shown comes from NeuraChat's own dashboard and landing page. None of the reference's claims were copied.

```bash
npm install
npm run score     # synthesise public/audio/score.wav (music bed + UI sounds)
npx remotion render Film out/neurachat-demo.mp4 --browser-executable=<chrome-headless-shell>
```

Vertical cut (1080 × 1920): `npx remotion render FilmVertical out/neurachat-demo-vertical.mp4 --browser-executable=<chrome-headless-shell>`. Layout picks vertical positions from `VertCtx` (`vx/vy/vw` on `Enter`, `VCARD`/`VPHONE` slots in `src/ui.tsx`).

For review frames: `COMP=Film REMOTION_BROWSER=<chrome> node scripts/stills.mjs 60 600 1500`.

## Timeline (`src/timeline.json`)

| time | scene | what it shows |
|---|---|---|
| 0–8.5 | Hook | SAY GOODBYE TO / MANUAL REPLIES. An unread-chats card fills up. |
| 8.5–16 | Meet | Logo, MEET NEURA CHAT., then three branches: AI Chatbots, Campaigns, Leads. |
| 16–28 | Campaigns | Campaign form and phone; personalised `{{name}}`; lead segments; template builder. |
| 28–32 | Schedule | Calendar, time slot, and a confirmation that it's scheduled. |
| 32–42 | Chatbots | No-code flow builder, then Build with AI, then appointment booking in chat. |
| 42–54 | Inbox | Shared inbox, assign to an agent, the lead profile, history. |
| 54–60 | Follow-ups | Drip campaign timeline, then reminders. |
| 60–66 | FAQ / Commerce | FAQ bot auto-answers, then catalog plus pay-in-chat. |
| 66–72 | Analytics | Sent / delivered / read / clicked, plus monthly stats. |
| 72–78 | Integrations | Shopify, Sheets, Zapier, Slack, Make, n8n, Webhooks, REST API. |
| 78–85 | Words | AI CHATBOTS. BULK CAMPAIGNS. CRM BUILT-IN. AUTO FOLLOW-UPS. NO CODE NEEDED. |
| 85–91 | End | Logo, TURN WHATSAPP INTO YOUR SALES MACHINE., BOOK A DEMO. |

The scenes are in `src/scenes1.tsx` and `src/scenes2.tsx`. Each takes local time `t` in seconds.
Shared UI (cards, fields, phone, bubbles) is in `src/ui.tsx`, and colours and easing are in `src/lib.tsx`.
If you change scene times, update the SFX cue lists in `scripts/make_score.py` to match.

The demo business (Aura Salon & Spa), the people and all the numbers are made up for illustration.
`public/brand/nc-logo.png` is a low-resolution copy of the mark. Swap in the original file for sharper large logos.
