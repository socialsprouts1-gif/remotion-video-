import { useEffect, useState } from 'react'
import { X, Sparkles, ArrowRight } from 'lucide-react'
import { scrollTo } from '../lib/smooth'

// Shown until 3 Jan 2027, 9 PM IST (same as the celebration); a visitor can close it.
const END = new Date('2027-01-03T21:00:00+05:30')
const KEY = 'nx-ny-2027-closed'

export default function NewYearBanner() {
  const [show, setShow] = useState(() => {
    try { return Date.now() < END.getTime() && !localStorage.getItem(KEY) } catch { return Date.now() < END.getTime() }
  })

  useEffect(() => {
    document.documentElement.style.setProperty('--banner-h', show ? '40px' : '0px')
  }, [show])

  if (!show) return null
  const close = () => {
    try { localStorage.setItem(KEY, '1') } catch { /* private mode */ }
    setShow(false)
  }

  return (
    <div className="ny-banner" role="region" aria-label="New Year message">
      <span className="ny-banner__spark" aria-hidden="true"><Sparkles size={15} /></span>
      <p>
        <b>Happy New Year 2027!</b>
        <span className="ny-banner__more"> Start the year on autopilot with a free automation audit.</span>
      </p>
      <button className="ny-banner__cta" onClick={() => scrollTo('#contact')}>
        Book now <ArrowRight size={14} />
      </button>
      <button className="ny-banner__close" onClick={close} aria-label="Close New Year banner"><X size={16} /></button>
    </div>
  )
}
