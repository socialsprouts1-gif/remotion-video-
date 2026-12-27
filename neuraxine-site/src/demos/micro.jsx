import { useEffect, useRef, useState } from 'react'
import { Check, FileText, MousePointer2, Star, Send, Bell, Tag, PenLine } from 'lucide-react'
import BrandIcon from '../components/BrandIcon'

// Small looping demos for the services bento. Each one only animates while
// it is on screen, and holds a readable resting frame otherwise.

function useInView(ref) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref])
  return seen
}

// Advances 0..steps-1 every `ms` while visible, then loops after a pause.
function useLoop(ref, steps, ms, rest = 2200) {
  const visible = useInView(ref)
  const [i, setI] = useState(steps - 1)
  useEffect(() => {
    if (!visible || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let step = 0
    let t
    const tick = () => {
      setI(step)
      const wait = step === steps - 1 ? rest : ms
      step = (step + 1) % steps
      t = setTimeout(tick, wait)
    }
    tick()
    return () => clearTimeout(t)
  }, [visible, steps, ms, rest])
  return i
}

// ── Custom workflow: nodes light up in order, like an execution ──
const FLOW = [
  ['siGmail', 'Enquiry received', 'Rahul · 3 BHK'],
  ['siClaude', 'AI qualifies', 'score 86 · hot'],
  ['siGooglesheets', 'Sheet + CRM', 'row added'],
  ['siWhatsapp', 'WhatsApp sent', 'brochure + slot'],
]
export function WorkflowMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, FLOW.length + 1, 700, 2400)
  return (
    <div className="micro micro-flow" ref={ref}>
      <div className="flow">
        {FLOW.map(([icon, a, b], n) => (
          <div key={a} className={`fnode ${n < i ? 'is-done' : n === i ? 'is-run' : ''}`}>
            <span className="fnode__ic"><BrandIcon name={icon} size={15} /></span>
            <div><b>{a}</b><small>{b}</small></div>
            {n < i && <Check size={13} strokeWidth={3} className="fnode__ok" />}
          </div>
        ))}
      </div>
      <span className="micro-foot">{i >= FLOW.length ? 'Executed in 1.8 s · no manual work' : 'Running workflow…'}</span>
    </div>
  )
}

// ── Website chatbot ──
const CHAT = [
  ['in', 'Do you do weekend appointments?'],
  ['out', 'Yes, Saturdays 9 AM to 6 PM. Want me to check a slot for you?'],
  ['in', 'Yes please, this Saturday.'],
  ['out', '11:00 or 4:30 are free. I’ll hold one, may I have your WhatsApp number?'],
]
export function ChatbotMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, CHAT.length + 1, 1500)
  return (
    <div className="micro micro-chat" ref={ref}>
      <div className="mc-head"><span className="dot" />Ask SmileCare · AI assistant</div>
      <div className="mc-body">
        {CHAT.slice(0, Math.min(i + 1, CHAT.length)).map(([d, t]) => (
          <p key={t} className={d}>{t}</p>
        ))}
        {i >= CHAT.length && <span className="mc-lead"><Check size={12} strokeWidth={3} /> Lead captured · sent to WhatsApp</span>}
      </div>
    </div>
  )
}

// ── Document processing ──
const FIELDS = [
  ['Vendor', 'Shree Traders'],
  ['GSTIN', '27AAPFS••••1Z5'],
  ['Invoice no.', 'ST/24-25/0418'],
  ['Total', '₹18,640.00'],
]
export function DocsMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, FIELDS.length + 2, 850)
  return (
    <div className="micro micro-docs" ref={ref}>
      <div className={`doc ${i < FIELDS.length ? 'is-scanning' : ''}`}>
        <FileText size={16} />
        <i /><i /><i /><i className="short" /><i /><i className="short" />
        <span className="scan" aria-hidden="true" />
      </div>
      <dl>
        {FIELDS.map(([k, v], n) => (
          <div key={k} className={n <= i ? 'is-in' : ''}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        <div className={`saved ${i >= FIELDS.length ? 'is-in' : ''}`}>
          <BrandIcon name="siGooglesheets" size={13} /> Saved to Sheets
        </div>
      </dl>
    </div>
  )
}

// ── Content calendar ──
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const POSTS = [0, 2, 3, 5, 7, 8, 10, 12, 13]
export function ContentMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, POSTS.length + 1, 320, 2600)
  return (
    <div className="micro micro-content" ref={ref}>
      <div className="cal">
        {DAYS.map((d, n) => <span key={n} className="dow">{d}</span>)}
        {Array.from({ length: 14 }, (_, n) => {
          const k = POSTS.indexOf(n)
          return (
            <span key={n} className={`day ${k > -1 && k <= i ? `has k${k % 3}` : ''}`}>
              {k > -1 && k <= i && <BrandIcon name="siInstagram" size={11} color="currentColor" />}
            </span>
          )
        })}
      </div>
      <span className="micro-foot">{Math.min(i + 1, POSTS.length)} of {POSTS.length} posts scheduled</span>
    </div>
  )
}

// ── CRM pipeline ──
const STAGES = ['New', 'Contacted', 'Booked']
export function CrmMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, 3, 1300)
  return (
    <div className="micro micro-crm" ref={ref}>
      <div className="pipe">
        {STAGES.map((s, n) => (
          <div key={s} className="col">
            <span>{s}</span>
            {n === i && (
              <div className="deal" key={i}>
                <b>Rahul M.</b>
                <small>{['Form · just now', 'WhatsApp sent · day 0', 'Site visit · Sat'][i]}</small>
              </div>
            )}
            <div className="ghost" />
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Website builder ──
const BLOCKS = ['b-nav', 'b-hero', 'b-cta', 'b-c1', 'b-c2', 'b-c3', 'b-chat']
export function WebMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, BLOCKS.length + 1, 420, 2400)
  return (
    <div className="micro micro-web" ref={ref}>
      <div className="site">
        {BLOCKS.map((b, n) => (
          <span key={b} className={`blk ${b} ${n <= i ? 'is-in' : ''}`} />
        ))}
        <MousePointer2 size={16} className="ptr" style={{ '--x': `${[20, 60, 30, 18, 50, 80, 88, 88][i] || 20}%`, '--y': `${[8, 32, 52, 78, 78, 78, 88, 88][i] || 10}%` }} />
      </div>
    </div>
  )
}

// ── Instagram comment to DM ──
export function DmMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, 4, 1200)
  return (
    <div className="micro micro-dm" ref={ref}>
      <div className="ig-post">
        <span className="ig-thumb"><BrandIcon name="siInstagram" size={14} color="#fff" /></span>
        <div><b>@glowstudio</b><small>Reel · 12.4k views</small></div>
      </div>
      <p className="ig-comment"><b>priya.k</b> AUTOMATION</p>
      {i >= 1 && <p className="ig-dm">Hi Priya! Here’s the price list and free offer 👇<u>glowstudio.in/offer</u></p>}
      {i >= 2 && <p className="ig-dm">Want me to book a slot? Share your number.</p>}
      {i >= 3 && <span className="mc-lead"><Check size={12} strokeWidth={3} /> Lead saved · replied in 4 s</span>}
    </div>
  )
}

// ── Google reviews ──
const REVIEWS = [['Ananya S.', 'Super quick service, staff was lovely.'], ['Rohit M.', 'Booked on WhatsApp, zero waiting.']]
export function ReviewsMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, 4, 1200)
  const rating = ['4.2', '4.4', '4.6', '4.8'][i]
  return (
    <div className="micro micro-reviews" ref={ref}>
      <div className="rv-head">
        <b>{rating}</b>
        <span className="rv-stars">{[0, 1, 2, 3, 4].map((n) => <Star key={n} size={13} fill="currentColor" strokeWidth={0} />)}</span>
        <small>{126 + i * 3} reviews</small>
      </div>
      <span className="rv-sent"><Send size={12} /> Review request sent on WhatsApp</span>
      {REVIEWS.slice(0, Math.min(i, 2)).map(([n, t]) => (
        <div key={n} className="rv-item"><b>{n}</b><p>{t}</p><em>Replied by AI · in your tone</em></div>
      ))}
    </div>
  )
}

// ── Payment reminders ──
const PAY = ['Invoice sent', 'Reminder sent', 'Paid']
export function PaymentsMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, 3, 1300)
  return (
    <div className="micro micro-pay" ref={ref}>
      <div className="inv">
        <div><small>INV-0418 · Mehta & Co.</small><b>₹12,500</b></div>
        <span className={`inv-status s${i}`}>{i === 2 ? 'Paid' : i === 1 ? 'Overdue 2d' : 'Due Fri'}</span>
      </div>
      <ol className="pay-steps">
        {PAY.map((p, n) => (
          <li key={p} className={n <= i ? 'is-in' : ''}>
            {n === 0 ? <Send size={12} /> : n === 1 ? <Bell size={12} /> : <Check size={12} strokeWidth={3} />}
            {p}{n === 1 && ' · WhatsApp'}{n === 2 && ' · Razorpay'}
          </li>
        ))}
      </ol>
    </div>
  )
}

// ── Reports ──
const BARS = [38, 52, 46, 64, 58, 76, 88]
export function ReportsMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, BARS.length + 1, 260, 2600)
  return (
    <div className="micro micro-rep" ref={ref}>
      <div className="kpis">
        <div><small>Leads</small><b>{Math.round(42 + Math.min(i, 7) * 6)}</b><em>+18%</em></div>
        <div><small>Bookings</small><b>{Math.round(18 + Math.min(i, 7) * 2.6)}</b><em>+11%</em></div>
        <div><small>Revenue</small><b>₹{(1.2 + Math.min(i, 7) * 0.08).toFixed(2)}L</b><em>+9%</em></div>
      </div>
      <div className="bars">
        {BARS.map((h, n) => <i key={n} style={{ height: n <= i ? `${h}%` : '6%' }} />)}
      </div>
      <span className={`rep-wa ${i >= BARS.length ? 'is-in' : ''}`}><BrandIcon name="siWhatsapp" size={13} /> Monday summary sent: “Leads up 18%, mostly from Instagram.”</span>
    </div>
  )
}

// ── Email inbox ──
const MAILS = [['Priya Shah', 'Quote for 3 BHK interiors?', 'Lead'], ['Shree Traders', 'Invoice ST/0418 attached', 'Invoice'], ['Aman Gupta', 'Login not working', 'Support']]
export function EmailMicro() {
  const ref = useRef(null)
  const i = useLoop(ref, MAILS.length + 1, 900)
  return (
    <div className="micro micro-mail" ref={ref}>
      {MAILS.map(([f, sub, tag], n) => (
        <div key={f} className="mail">
          <div><b>{f}</b><small>{sub}</small></div>
          {n < i && <span className={`mtag t${n}`}><Tag size={10} /> {tag}</span>}
        </div>
      ))}
      <span className={`mail-draft ${i >= MAILS.length ? 'is-in' : ''}`}><PenLine size={12} /> 3 replies drafted · invoice filed</span>
    </div>
  )
}

export const micro = { dm: DmMicro, reviews: ReviewsMicro, payments: PaymentsMicro, reports: ReportsMicro, email: EmailMicro, workflow: WorkflowMicro, chatbot: ChatbotMicro, docs: DocsMicro, content: ContentMicro, crm: CrmMicro, web: WebMicro }
