import { useEffect, useRef, useState } from 'react'

// Full-screen New Year fireworks + confetti, shown once per visit.
// Runs only until END, then never renders again (auto-removed).
const END = new Date('2027-01-03T21:00:00+05:30')
const SEEN = 'nx-ny-2027-played'
const COLORS = ['#b9f227', '#e1f5a8', '#ffffff', '#ffd166', '#7dd3fc', '#ff7ab6']

export default function NewYearCelebration() {
  const [on, setOn] = useState(() => {
    if (Date.now() >= END.getTime()) return false
    try { return !sessionStorage.getItem(SEEN) } catch { return true }
  })
  const [fade, setFade] = useState(false)
  const canvas = useRef(null)

  useEffect(() => {
    if (!on) return
    try { sessionStorage.setItem(SEEN, '1') } catch { /* private mode */ }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const c = canvas.current
    const g = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w, h
    const size = () => { w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px' }
    size(); addEventListener('resize', size)

    const parts = []
    const rand = (a, b) => a + Math.random() * (b - a)
    const burst = (x, y) => {
      const col = COLORS[(Math.random() * COLORS.length) | 0]
      const n = 70
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, s = rand(2, 6.5) * dpr
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(55, 85), max: 85, col, r: rand(1.4, 2.6) * dpr, kind: 'spark' })
      }
    }
    const confetti = () => {
      for (let i = 0; i < 160; i++) {
        parts.push({ x: rand(0, w), y: rand(-h * 0.6, -10), vx: rand(-1, 1) * dpr, vy: rand(1.5, 4) * dpr, life: 260, max: 260,
          col: COLORS[(Math.random() * COLORS.length) | 0], r: rand(3, 6) * dpr, rot: rand(0, 6), vr: rand(-0.2, 0.2), kind: 'paper' })
      }
    }

    let t = 0, raf
    const shots = reduce ? [] : [10, 35, 60, 85, 110, 135, 160]
    if (!reduce) confetti()
    const tick = () => {
      t++
      if (shots.includes(t)) burst(rand(w * 0.15, w * 0.85), rand(h * 0.15, h * 0.45))
      g.clearRect(0, 0, w, h)
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]
        p.life--
        if (p.life <= 0) { parts.splice(i, 1); continue }
        p.x += p.vx; p.y += p.vy
        g.globalAlpha = Math.min(1, p.life / 30)
        g.fillStyle = p.col
        if (p.kind === 'spark') {
          p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.06 * dpr
          g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill()
        } else {
          p.vx += Math.sin((t + i) * 0.05) * 0.03 * dpr; p.rot += p.vr
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.r / 2, -p.r, p.r, p.r * 2); g.restore()
        }
      }
      g.globalAlpha = 1
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const f = setTimeout(() => setFade(true), reduce ? 2200 : 4600)
    const e = setTimeout(() => setOn(false), reduce ? 2800 : 5400)
    return () => { cancelAnimationFrame(raf); clearTimeout(f); clearTimeout(e); removeEventListener('resize', size) }
  }, [on])

  if (!on) return null
  const skip = () => { setFade(true); setTimeout(() => setOn(false), 500) }
  return (
    <div className={`ny-fx ${fade ? 'is-out' : ''}`} onClick={skip} role="presentation">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="ny-fx__text" aria-live="polite">
        <span>Happy New Year</span>
        <b>2027</b>
        <small>from Team Neuraxine</small>
      </div>
    </div>
  )
}
