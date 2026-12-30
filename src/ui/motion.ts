import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, type RefObject } from 'react'

gsap.registerPlugin(useGSAP)

export const prefersCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tilts a card toward the pointer and slides its foil. Expects `.foil > i` inside for the shimmer. */
export function useTilt(ref: RefObject<HTMLElement | null>, max = 13) {
  useGSAP((_, contextSafe) => {
    const el = ref.current
    if (!el || prefersCalm() || !contextSafe) return
    const streak = el.querySelector('.foil > i')
    gsap.set(el, { transformPerspective: 900 })
    const opts = { duration: 0.55, ease: 'power3.out' }
    const rx = gsap.quickTo(el, 'rotationX', opts), ry = gsap.quickTo(el, 'rotationY', opts)
    const fx = streak ? gsap.quickTo(streak, 'xPercent', opts) : null
    const move = contextSafe((e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = gsap.utils.clamp(-1, 1, ((e.clientX - r.left) / r.width) * 2 - 1)
      const y = gsap.utils.clamp(-1, 1, ((e.clientY - r.top) / r.height) * 2 - 1)
      rx(-y * max); ry(x * max); fx?.(x * 34)
    }) as (e: PointerEvent) => void
    const rest = contextSafe(() => { rx(0); ry(0); fx?.(-30) }) as () => void
    if (streak) gsap.fromTo(streak, { xPercent: -45 }, { xPercent: 45, duration: 1.8, delay: 0.7, ease: 'power2.inOut' })
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', rest)
    el.addEventListener('pointercancel', rest)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', rest)
      el.removeEventListener('pointercancel', rest)
    }
  }, { scope: ref })
}

/** Pauses every CSS and GSAP animation while the tab is hidden. */
export function usePauseWhenHidden() {
  useEffect(() => {
    const sync = () => {
      document.documentElement.classList.toggle('tab-hidden', document.hidden)
      if (document.hidden) gsap.ticker.sleep(); else gsap.ticker.wake()
    }
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
}

export { gsap, useGSAP }
