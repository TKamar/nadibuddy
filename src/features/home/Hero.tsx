import { useRef, useState } from 'react'
import { King } from '@/art/King'
import { SvgCrown } from '@/art/SvgCrown'
import { useGroomPhotos } from '@/data/photos'
import { gsap, prefersCalm, useGSAP, useTilt } from '@/ui/motion'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const photos = useGroomPhotos()
  /** Even: the illustrated king. Odd: the next real photo. */
  const [turn, setTurn] = useState(0)
  const [photo, setPhoto] = useState(0)
  useTilt(card)
  const { contextSafe } = useGSAP(() => {
    if (prefersCalm()) return
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('.hero-deal', { yPercent: 70, xPercent: -40, rotation: -38, duration: 0.9 })
      .from('.hero-crown', { y: -260, rotation: 50, duration: 0.75, ease: 'bounce.out' }, 0.45)
    gsap.to('.hero-crown-float', { y: -9, rotation: 3, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.3 })
  }, { scope: root })
  const flip = contextSafe(() => {
    if (!photos.length) return
    const next = turn + 1
    if (next % 2) setPhoto(((next - 1) / 2) % photos.length)
    setTurn(next)
    gsap.to('.hero-flip', { rotationY: next * 180, duration: prefersCalm() ? 0 : 0.7, ease: 'back.out(1.3)', overwrite: 'auto' })
  })
  return (
    <header ref={root} className="hero">
      <div className="hero-deal">
        <div ref={card} className="hero-card">
          <button type="button" className="hero-flip" onClick={flip} aria-label={turn % 2 ? 'להפוך חזרה למלך המאויר' : 'להפוך את קלף המלך'}>
            <span className="hero-side grain"><King className="block w-full" /></span>
            <span className="hero-side hero-photo grain">{photos[photo] && <img src={photos[photo]} alt="נדב NadiBuddy" draggable={false} />}</span>
          </button>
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
