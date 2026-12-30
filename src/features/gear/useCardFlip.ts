import { useLayoutEffect, useRef, type RefObject } from 'react'
import { Flip } from 'gsap/Flip'
import { gsap, prefersCalm, useGSAP } from '@/ui/motion'

gsap.registerPlugin(Flip)

export type Capture = (ids: Iterable<string>, options?: { from?: { el: Element; id: string } | null; lead?: string }) => void
type Pending = { ids: Set<string>; lead?: string; state: Flip.FlipState | null; tiles: Map<Element, DOMRect> }

const idOf = (el: Element) => el.getAttribute('data-flip-id') ?? ''

/**
 * Cards keep their identity wherever they are drawn: table, fan or spread. Call `capture` just before a state change with
 * the card ids involved; after the next render they travel from the old place to the new one. `lead` is the star of the
 * move, and `from` lets a brand-new card start at another element. Nothing here delays the change itself.
 */
export function useCardFlip(root: RefObject<HTMLElement | null>): Capture {
  const pending = useRef<Pending | null>(null)
  const { contextSafe } = useGSAP({ scope: root })
  const find = (ids: Set<string>) => gsap.utils.toArray<HTMLElement>('[data-flip-id]', root.current).filter((el) => ids.has(idOf(el)))
  const tiles = () => gsap.utils.toArray<HTMLElement>('.gear-other', root.current)

  const play = contextSafe((p: Pending) => {
    const cards = find(p.ids)
    if (prefersCalm() || !p.state) {
      gsap.fromTo(cards, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none', clearProps: 'opacity' })
      return
    }
    // a second tap mid-flight continues from where the cards are right now
    Flip.killFlipsOf(cards, false)
    gsap.set(cards, { clearProps: 'transform,opacity,width,height,top,left,position,zIndex' })
    const lead = cards.filter((el) => idOf(el) === p.lead), rest = cards.filter((el) => idOf(el) !== p.lead)
    if (rest.length) Flip.from(p.state, { targets: rest, scale: true, duration: 0.65, ease: 'back.out(1.7)', stagger: { amount: Math.min(0.25, rest.length * 0.035) }, clearProps: 'all' })
    if (lead.length) Flip.from(p.state, { targets: lead, scale: true, duration: 0.6, ease: 'back.out(1.15)', zIndex: 50, clearProps: 'all' })
    for (const el of tiles()) {
      const was = p.tiles.get(el), now = el.getBoundingClientRect()
      if (!was || el.dataset.open !== undefined) continue
      const x = was.left - now.left, y = was.top - now.top
      if (x || y) gsap.fromTo(el, { x, y }, { x: 0, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'transform', overwrite: true })
    }
  }) as (p: Pending) => void

  useLayoutEffect(() => {
    const p = pending.current
    if (!p) return
    pending.current = null
    play(p)
  })

  return (ids, { from, lead } = {}) => {
    const set = new Set(ids)
    const next: Pending = { ids: set, state: null, tiles: new Map(), ...(lead && { lead }) }
    if (!prefersCalm()) {
      const sources: Element[] = find(set)
      const before = from?.el.getAttribute('data-flip-id')
      if (from) { from.el.setAttribute('data-flip-id', from.id); if (!sources.includes(from.el)) sources.push(from.el) }
      next.state = Flip.getState(sources)
      if (from) { if (before == null) from.el.removeAttribute('data-flip-id'); else from.el.setAttribute('data-flip-id', before) }
      next.tiles = new Map(tiles().map((el) => [el, el.getBoundingClientRect()]))
    }
    pending.current = next
  }
}
