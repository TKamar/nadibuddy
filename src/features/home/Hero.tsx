import { useRef } from 'react'
import { King } from '@/art/King'
import { SvgCrown } from '@/art/SvgCrown'
import { gsap, prefersCalm, useGSAP, useTilt } from '@/ui/motion'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  useTilt(card)
  useGSAP(() => {
    if (prefersCalm()) return
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('.hero-deal', { yPercent: 70, xPercent: -40, rotation: -38, duration: 0.9 })
      .from('.hero-crown', { y: -260, rotation: 50, duration: 0.75, ease: 'bounce.out' }, 0.45)
    gsap.to('.hero-crown-float', { y: -9, rotation: 3, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.3 })
  }, { scope: root })
  return (
    <header ref={root} className="hero">
      <div className="hero-deal">
        <div ref={card} className="hero-card grain">
          <King className="block w-full" />
          <div className="foil"><i /></div>
          <div className="hero-crown"><div className="hero-crown-float"><SvgCrown className="w-full" /></div></div>
        </div>
      </div>
      <h1 className="hero-title">
        <span className="hero-name">נדב <bdi>NadiBuddy</bdi></span>
        <span className="hero-line">יורד מהשוק,</span>
        <span className="hero-line">עולה על האש</span>
      </h1>
    </header>
  )
}
