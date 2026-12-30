import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { SvgCrown } from '@/art/SvgCrown'
import { gsap, prefersCalm, useGSAP } from '@/ui/motion'

const SIZE = 150 // width while falling

/**
 * The groom's crown falls from the top of the screen, hits `target`, hops once and settles on it.
 * Runs once per mount. `onLand` fires at the first hit, `onDone` when the crown rests and can be replaced by the real one.
 */
export function CrownDrop({ target, onLand, onDone }: { target: Element; onLand?: () => void; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP((_, contextSafe) => {
    const el = ref.current!, box = target.getBoundingClientRect()
    if (prefersCalm() || box.bottom < 0) return onDone()
    // Page coordinates, so scrolling during the fall does not detach the crown from its target.
    const x = box.left + box.width / 2 - SIZE / 2 + window.scrollX, y = box.top + box.height / 2 + window.scrollY
    const rest = box.width / SIZE, side = box.left > innerWidth / 2 ? -1 : 1
    const landed = contextSafe!(() => onLand?.()) as () => void
    gsap.set(el, { x: x + side * 46, y: window.scrollY - 170, yPercent: -50, scale: 1.25, rotation: side * -200, autoAlpha: 1 })
    gsap.timeline({ onComplete: onDone })
      .to(el, { y, duration: 0.78, ease: 'power2.in' }, 0)
      .to(el, { x, duration: 0.78, ease: 'power1.out' }, 0)
      .to(el, { rotation: side * 14, duration: 0.78, ease: 'none' }, 0)
      .to(el, { scale: rest * 1.7, duration: 0.78, ease: 'power1.in' }, 0)
      .call(landed)
      .to(el, { y: y - 46, rotation: side * -18, duration: 0.2, ease: 'power2.out' })
      .to(el, { y, scale: rest, duration: 0.2, ease: 'power2.in' })
      .to(el, { rotation: 0, duration: 0.55, ease: 'elastic.out(1.3, 0.35)' })
  }, [])
  return createPortal(<div ref={ref} aria-hidden="true" className="rides-crown-drop" style={{ width: SIZE }}><SvgCrown /></div>, document.body)
}
