import { useRef } from 'react'
import { Campfire } from '@/art/Scenes'
import { useMembers } from '@/data/members'
import { gsap, prefersCalm, useGSAP } from '@/ui/motion'
import { MiniCard } from './bits'

/** Nobody owes anybody anything: the whole deck sits around the fire. */
export function AllSettled() {
  const ref = useRef<HTMLDivElement>(null), members = useMembers()
  useGSAP(() => {
    if (prefersCalm()) { gsap.from(ref.current, { opacity: 0, duration: 0.5 }); return }
    gsap.timeline()
      .from('.expenses-fire', { scale: 0.7, opacity: 0, transformOrigin: '50% 90%', duration: 0.9, ease: 'elastic.out(1, .55)' })
      .from('.expenses-seat > *', { y: 90, rotation: 25, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'back.out(1.6)' }, 0.25)
      .from('.expenses-fire-text > *', { y: 22, opacity: 0, duration: 0.4, stagger: 0.09, ease: 'power3.out' }, 0.5)
  }, { scope: ref })
  return (
    <div ref={ref} className="expenses-camp">
      <div className="expenses-circle" style={{ '--w': `${Math.max(11, Math.min(17, 120 / members.length))}%` } as React.CSSProperties}>
        {members.map((m, i) => {
          // Seats follow an arc behind the fire, from one side to the other.
          const t = members.length === 1 ? 0.5 : i / (members.length - 1), angle = Math.PI * (1.06 - t * 1.12)
          return <span key={m.id} className="expenses-seat" style={{ left: `${50 + Math.cos(angle) * 41}%`, top: `${70 - Math.sin(angle) * 48}%`, rotate: `${(t - 0.5) * 50}deg` }}><MiniCard id={m.id} /></span>
        })}
        <Campfire className="expenses-fire" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} className="expenses-spark" style={{ left: `${41 + ((i * 7) % 19)}%`, animationDelay: `${i * 0.43}s`, '--sway': `${((i * 13) % 50) - 25}px` } as React.CSSProperties} />)}
      </div>
      <div className="expenses-fire-text"><h2 className="text-7xl">אף אחד לא חייב לאף אחד</h2>
        <p className="mt-3 text-lg">רגע היסטורי. צלמו מסך לפני שמישהו הולך לקנות קרח.</p></div>
    </div>
  )
}
