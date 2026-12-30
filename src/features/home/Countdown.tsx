import { useEffect, useRef, useState } from 'react'
import { gsap, prefersCalm, useGSAP } from '@/ui/motion'

function FlipCard({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  useGSAP(() => {
    if (first.current) { first.current = false; return }
    if (!prefersCalm()) gsap.fromTo(ref.current, { rotationX: -88 }, { rotationX: 0, duration: 0.42, ease: 'back.out(1.7)', transformPerspective: 400 })
  }, [value])
  return (
    <div className="flex-1 text-center">
      <div ref={ref} className="paper grain grid aspect-[4/5] max-h-28 w-full place-items-center">
        <span className="money font-poster text-[clamp(3rem,15vw,4.6rem)] leading-none font-bold">{value}</span>
      </div>
      <span className="mt-2.5 block text-sm font-medium">{label}</span>
    </div>
  )
}

const UNITS = [['ימים', 86400], ['שעות', 3600], ['דקות', 60], ['שניות', 1]] as const

export function Countdown({ startsAt }: { startsAt: string | null }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!startsAt) return
    const t = setInterval(() => { if (!document.hidden) setNow(Date.now()) }, 1000)
    return () => clearInterval(t)
  }, [startsAt])

  if (startsAt && new Date(startsAt).getTime() <= now)
    return <h2 className="text-6xl text-gold">זה קורה. עזבו את הטלפון.</h2>

  let left = startsAt ? Math.floor((new Date(startsAt).getTime() - now) / 1000) : 0
  const values = UNITS.map(([label, size]) => {
    const n = Math.floor(left / size)
    left -= n * size
    return { label, value: startsAt ? String(n).padStart(2, '0') : '?' }
  })
  return (
    <section aria-label="ספירה לאחור">
      <h2 className="mb-1 text-5xl">{startsAt ? 'הגחלים נדלקות בעוד' : 'התאריך עוד על האש'}</h2>
      {!startsAt && <p className="mb-4 text-cream/85">כשנסגור יום ושעה, הקלפים האלה יתחילו להתהפך.</p>}
      <div role="timer" aria-live="off" className="mt-4 flex gap-2.5">{values.map((v) => <FlipCard key={v.label} {...v} />)}</div>
    </section>
  )
}
