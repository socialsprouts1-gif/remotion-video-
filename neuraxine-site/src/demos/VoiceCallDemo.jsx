import { useCallback, useEffect, useRef, useState } from 'react'
import { Phone as PhoneIcon, PhoneOff, Mic, MicOff, Volume2, Grid3x3, Play, Check } from 'lucide-react'
import { Phone, ModeBadge } from '../components/Devices'
import BrandIcon from '../components/BrandIcon'

// AI voice calling demo. Two modes:
//  - "Play a sample call": a scripted two-voice call spoken by the browser's own
//    speech engine, with a live transcript and the events the system logs.
//  - "Talk to the agent": the visitor speaks (or taps replies) and the agent
//    answers out loud, using the browser's speech recognition where available.

const SCENARIOS = {
  inbound: {
    label: 'Inbound · clinic booking',
    business: 'SmileCare Dental',
    caller: '+91 98••• ••210',
    direction: 'Incoming call',
    lines: [
      ['agent', 'Good morning, SmileCare Dental. This is Aria, the clinic’s AI assistant. How can I help you?'],
      ['caller', 'Hi, I have a toothache. Can I see a dentist today?'],
      ['agent', 'I’m sorry to hear that. Doctor Mehta has a slot today at four thirty. Shall I book it for you?'],
      ['caller', 'Yes, please.'],
      ['agent', 'Done. You’re booked for four thirty today. I’ve sent the address and a reminder on WhatsApp.'],
    ],
    events: [
      [0, 'Call answered', 'in 1 ring, 24/7'],
      [1, 'Intent detected', 'urgent appointment'],
      [2, 'Calendar checked', 'today 4:30 PM free'],
      [4, 'Appointment booked', 'Dr. Mehta · 4:30 PM'],
      [4, 'WhatsApp sent', 'address + reminder'],
    ],
    summary: { outcome: 'Appointment booked', sentiment: 'Positive', next: 'Reminder 2 hours before' },
  },
  outbound: {
    label: 'Outbound · lead follow-up',
    business: 'Skyline Realty',
    caller: 'Rohan K. · new lead',
    direction: 'Calling lead',
    lines: [
      ['agent', 'Hi Rohan, this is Aria from Skyline Realty. You enquired about three bedroom flats in Baner. Is this a good time?'],
      ['caller', 'Yes, go ahead.'],
      ['agent', 'Great. What budget range are you looking at?'],
      ['caller', 'Around one point two crore.'],
      ['agent', 'Perfect, we have two options in that range. Would you like a site visit this Saturday?'],
      ['caller', 'Saturday morning works.'],
      ['agent', 'Booked for Saturday at eleven. I’ll WhatsApp you the location and the brochure.'],
    ],
    events: [
      [0, 'Outbound call placed', '42 seconds after the enquiry'],
      [3, 'Lead qualified', 'budget ₹1.2 Cr · 3 BHK'],
      [3, 'Lead scored', '86 / 100 · hot'],
      [6, 'Site visit booked', 'Saturday 11:00 AM'],
      [6, 'CRM updated', 'stage: visit scheduled'],
    ],
    summary: { outcome: 'Site visit booked', sentiment: 'Interested', next: 'Brochure + location on WhatsApp' },
  },
  missed: {
    label: 'Missed-call callback',
    business: 'Glow Studio',
    caller: '+91 97••• ••203',
    direction: 'Calling back',
    lines: [
      ['agent', 'Hi, this is Glow Studio calling back. We missed your call a few minutes ago. How can we help?'],
      ['caller', 'I wanted to know the price for a hair spa.'],
      ['agent', 'A hair spa is nine hundred rupees. We have a slot tomorrow at six PM. Shall I book it?'],
      ['caller', 'Yes, book it.'],
      ['agent', 'Done! See you tomorrow at six. The details are on WhatsApp.'],
    ],
    events: [
      [0, 'Missed call detected', 'auto callback in 2 min'],
      [2, 'Price answered', 'Hair spa · ₹900'],
      [4, 'Appointment booked', 'tomorrow 6:00 PM'],
      [4, 'WhatsApp sent', 'booking details'],
    ],
    summary: { outcome: 'Missed call recovered', sentiment: 'Positive', next: 'Reminder the day before' },
  },
}

// Live mode: a small English receptionist for the clinic, answered in the browser.
const LIVE_GREETING = 'Hello, SmileCare Dental, this is Aria. How can I help you today?'
const LIVE_SUGGESTIONS = ['Book an appointment', 'What are your fees?', 'Where are you located?', 'Tomorrow at 11 works']
function liveReply(text, state) {
  const s = text.toLowerCase()
  if (state.offered && /(4|four)[: ]?30|today|11|eleven|tomorrow|works|yes|okay|ok|sure|book it/.test(s)) {
    const slot = /tomorrow|11|eleven/.test(s) ? 'tomorrow at eleven AM' : 'today at four thirty'
    return { text: `Done. You’re booked ${slot}. I’ve sent the details on WhatsApp. Anything else?`, event: ['Appointment booked', slot], state: { offered: false, booked: true } }
  }
  if (/book|appointment|slot|see a doctor|dentist|checkup|check-up|cleaning|pain|tooth/.test(s))
    return { text: 'Sure. I have today at four thirty, or tomorrow at eleven AM. Which works better for you?', event: ['Calendar checked', '2 free slots'], state: { offered: true } }
  if (/price|fee|cost|charge|how much/.test(s))
    return { text: 'A consultation is three hundred rupees, and a teeth cleaning is fifteen hundred. Would you like to book one?', event: ['Fees answered', 'consultation ₹300'], state: { offered: true } }
  if (/where|address|location|located|direction/.test(s))
    return { text: 'We’re on the second floor of Lotus Plaza, College Road, Nashik. I can WhatsApp you the map.', event: ['Location shared', 'Lotus Plaza, Nashik'], state }
  if (/time|open|hours|timing|sunday/.test(s))
    return { text: 'We’re open Monday to Saturday, nine AM to eight PM.', event: ['Timings answered', 'Mon–Sat 9–8'], state }
  if (/thank|bye|that's all|nothing/.test(s))
    return { text: 'You’re welcome. Have a great day!', event: ['Call wrapped up', 'summary sent'], state, end: true }
  return { text: 'I can help with appointments, fees, timings or directions. Or I can connect you to the front desk.', event: ['Clarifying', 'offered options'], state }
}

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(1, '0')}:${String(s % 60).padStart(2, '0')}`

export default function VoiceCallDemo() {
  const [key, setKey] = useState('inbound')
  const [mode, setMode] = useState('idle') // idle | sample | live | ended
  const [lines, setLines] = useState([])
  const [speaking, setSpeaking] = useState(null) // 'agent' | 'caller' | null
  const [listening, setListening] = useState(false)
  const [events, setEvents] = useState([])
  const [secs, setSecs] = useState(0)
  const [typed, setTyped] = useState('')
  const [note, setNote] = useState('')
  const run = useRef(0)
  const liveState = useRef({})
  const recog = useRef(null)
  const body = useRef(null)
  const sc = SCENARIOS[key]

  const tts = typeof window !== 'undefined' && 'speechSynthesis' in window
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

  // Pick two different voices once they are loaded.
  const voices = useRef({ agent: null, caller: null })
  useEffect(() => {
    if (!tts) return
    const pick = () => {
      const all = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang))
      const indian = all.filter((v) => /en-IN/i.test(v.lang))
      const female = (v) => /female|veena|samantha|zira|aria|google uk english female|heera|raveena|karen|moira/i.test(v.name)
      voices.current.agent = indian.find(female) || all.find(female) || indian[0] || all[0] || null
      voices.current.caller = indian.find((v) => v !== voices.current.agent) || all.find((v) => v !== voices.current.agent && !female(v)) || all.find((v) => v !== voices.current.agent) || null
    }
    pick()
    window.speechSynthesis.addEventListener?.('voiceschanged', pick)
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', pick)
  }, [tts])

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [lines, listening, mode])

  // Call timer.
  useEffect(() => {
    if (mode !== 'sample' && mode !== 'live') return
    const t = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [mode])

  const stopAll = useCallback(() => {
    run.current++
    if (tts) window.speechSynthesis.cancel()
    try {
      recog.current?.abort()
    } catch {}
    setSpeaking(null)
    setListening(false)
  }, [tts])
  useEffect(() => stopAll, [stopAll])

  const say = (who, text, id) =>
    new Promise((resolve) => {
      if (id !== run.current) return resolve()
      setSpeaking(who)
      setLines((l) => [...l, [who, text]])
      const done = () => {
        if (id === run.current) setSpeaking(null)
        setTimeout(resolve, 260)
      }
      if (tts && (voices.current.agent || voices.current.caller)) {
        const u = new SpeechSynthesisUtterance(text)
        u.voice = (who === 'agent' ? voices.current.agent : voices.current.caller) || null
        u.lang = u.voice?.lang || 'en-IN'
        u.rate = who === 'agent' ? 1.03 : 1.0
        u.pitch = who === 'agent' ? 1.12 : 0.85
        u.onend = done
        u.onerror = done
        window.speechSynthesis.speak(u)
      } else {
        setTimeout(done, 900 + text.length * 45)
      }
    })

  const reset = (nextKey = key) => {
    stopAll()
    setKey(nextKey)
    setMode('idle')
    setLines([])
    setEvents([])
    setSecs(0)
    setNote('')
  }

  const playSample = async () => {
    stopAll()
    const id = run.current
    setMode('sample')
    setLines([])
    setEvents([])
    setSecs(0)
    setNote('')
    const s = SCENARIOS[key]
    for (let i = 0; i < s.lines.length; i++) {
      if (id !== run.current) return
      const [who, text] = s.lines[i]
      await say(who, text, id)
      const evs = s.events.filter(([at]) => at === i).map(([, a, b]) => [a, b])
      if (evs.length && id === run.current) setEvents((e) => [...e, ...evs])
    }
    if (id === run.current) setMode('ended')
  }

  const agentTurn = async (text, id) => {
    const r = liveReply(text, liveState.current)
    liveState.current = r.state
    setEvents((e) => [...e, r.event])
    await say('agent', r.text, id)
    if (id !== run.current) return
    if (r.end) return setMode('ended')
    listen(id)
  }

  const listen = (id) => {
    if (!SR || id !== run.current) return
    const rec = new SR()
    recog.current = rec
    rec.lang = 'en-IN'
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript
      setListening(false)
      setLines((l) => [...l, ['caller', text]])
      agentTurn(text, id)
    }
    rec.onerror = (e) => {
      setListening(false)
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setNote('Microphone blocked. Tap a reply below or type instead.')
      else if (e.error === 'no-speech') setNote('Didn’t catch that. Tap the mic to try again, or tap a reply.')
    }
    rec.onend = () => setListening(false)
    try {
      rec.start()
      setListening(true)
      setNote('')
    } catch {
      setListening(false)
    }
  }

  const startLive = async () => {
    stopAll()
    const id = run.current
    liveState.current = {}
    setMode('live')
    setLines([])
    setEvents([['Call answered', 'live demo · in your browser']])
    setSecs(0)
    setNote(SR ? '' : 'Voice input isn’t supported in this browser. Tap a reply or type below.')
    await say('agent', LIVE_GREETING, id)
    listen(id)
  }

  const sendTyped = (text) => {
    const t = text.trim()
    if (!t || mode !== 'live') return
    try {
      recog.current?.abort()
    } catch {}
    setListening(false)
    setTyped('')
    setLines((l) => [...l, ['caller', t]])
    agentTurn(t, run.current)
  }

  const endCall = () => {
    stopAll()
    setMode(lines.length ? 'ended' : 'idle')
  }

  const active = mode === 'sample' || mode === 'live'
  const status = active ? fmt(secs) : mode === 'ended' ? `Call ended · ${fmt(secs)}` : 'Ready'
  const live = mode === 'live' || (mode === 'ended' && events[0]?.[1]?.startsWith('live'))

  return (
    <div className="demo demo-voice">
      <div className="demo__bar">
        <div className="chips" role="tablist" aria-label="Call type">
          {Object.entries(SCENARIOS).map(([k, v]) => (
            <button key={k} role="tab" aria-selected={k === key} className={`chip ${k === key ? 'is-on' : ''}`} onClick={() => reset(k)}>
              {v.label}
            </button>
          ))}
        </div>
        <ModeBadge live={tts} liveText="Real voice · plays in your browser" offText="Text only in this browser" />
      </div>

      <div className="demo-voice__grid">
        <Phone>
          <div className={`call ${active ? 'is-active' : ''}`}>
            <div className="call__top">
              <span className="call__dir">{live ? 'Live demo call' : sc.direction}</span>
              <div className={`call__avatar ${speaking ? `is-${speaking}` : ''}`}>
                <span>{(live ? 'SmileCare Dental' : sc.business)[0]}</span>
                <i aria-hidden="true" />
              </div>
              <b className="call__name">{live ? 'SmileCare Dental' : sc.business}</b>
              <small className="call__status">{live ? 'You · on the line' : sc.caller} · {status}</small>
            </div>

            <div className={`call__wave ${speaking ? `is-${speaking}` : listening ? 'is-listening' : ''}`} aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => (
                <i key={i} style={{ '--i': i, '--h': `${25 + ((i * 41) % 70)}%` }} />
              ))}
            </div>

            <div className="call__transcript" ref={body} data-lenis-prevent aria-live="polite">
              {!lines.length && (
                <p className="call__hint">
                  {mode === 'idle' ? 'Press play to hear a real call, or talk to the agent yourself.' : 'Connecting…'}
                </p>
              )}
              {lines.map(([who, text], i) => (
                <p key={i} className={`cl ${who}`}>
                  <span>{who === 'agent' ? 'AI agent' : live ? 'You' : 'Caller'}</span>
                  {text}
                </p>
              ))}
              {listening && <p className="cl listening"><Mic size={14} /> Listening…</p>}
            </div>

            {mode === 'live' && (
              <div className="call__replies">
                {LIVE_SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => sendTyped(s)}>{s}</button>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    sendTyped(typed)
                  }}
                >
                  <input id="voice-typed" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Or type what you’d say…" aria-label="Type what you'd say" />
                </form>
              </div>
            )}

            <div className="call__controls">
              {active ? (
                <>
                  <span className="cbtn ghost" aria-hidden="true"><MicOff size={20} /></span>
                  <span className="cbtn ghost" aria-hidden="true"><Grid3x3 size={20} /></span>
                  {mode === 'live' && SR ? (
                    <button className={`cbtn ${listening ? 'is-on' : ''}`} onClick={() => listen(run.current)} aria-label="Speak">
                      <Mic size={20} />
                    </button>
                  ) : (
                    <span className="cbtn ghost" aria-hidden="true"><Volume2 size={20} /></span>
                  )}
                  <button className="cbtn end" onClick={endCall} aria-label="End call"><PhoneOff size={22} /></button>
                </>
              ) : (
                <>
                  <button className="cbtn start" onClick={playSample} aria-label="Play sample call"><Play size={20} /></button>
                  <button className="cbtn accept" onClick={startLive} aria-label="Talk to the agent"><PhoneIcon size={22} /></button>
                </>
              )}
            </div>
            {!active && (
              <div className="call__labels" aria-hidden="true">
                <span>Play sample</span>
                <span>Talk to it</span>
              </div>
            )}
          </div>
        </Phone>

        <div className="log voice-log">
          <div className="log__head">Call intelligence</div>
          <ol data-lenis-prevent>
            {events.map(([a, b], i) => (
              <li key={i}>
                <span className="log__dot" />
                <div>
                  <b>{a}</b>
                  <em>{b}</em>
                </div>
              </li>
            ))}
            {!events.length && <li className="muted voice-empty">Events appear here as the call happens.</li>}
          </ol>
          {mode === 'ended' && (
            <div className="call-summary">
              <span className="label">Call summary · sent to the owner on WhatsApp</span>
              <dl>
                <div><dt>Outcome</dt><dd><Check size={14} strokeWidth={3} /> {live ? (liveState.current.booked ? 'Appointment booked' : 'Questions answered') : sc.summary.outcome}</dd></div>
                <div><dt>Duration</dt><dd>{fmt(secs)}</dd></div>
                <div><dt>Sentiment</dt><dd>{live ? 'Positive' : sc.summary.sentiment}</dd></div>
                <div><dt>Next step</dt><dd>{live ? 'Reminder before the visit' : sc.summary.next}</dd></div>
              </dl>
              <span className="call-summary__wa"><BrandIcon name="siWhatsapp" size={14} /> Delivered</span>
            </div>
          )}
          {note && <p className="note">{note}</p>}
          <p className="note">
            Turn your sound on. The sample calls use your browser’s built-in voices; in production the agent runs on a natural voice engine over a real phone number, in Hindi, English or Hinglish.
          </p>
        </div>
      </div>
    </div>
  )
}
