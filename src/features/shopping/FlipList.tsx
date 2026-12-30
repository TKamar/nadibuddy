import { Flip } from 'gsap/Flip'
import { Component, createRef, type ReactNode } from 'react'
import { gsap, prefersCalm } from '@/ui/motion'

gsap.registerPlugin(Flip)

/**
 * A list whose rows glide to their new places. A class, because getSnapshotBeforeUpdate is the only
 * React hook-in that measures the old layout right before the DOM changes.
 */
export class FlipList extends Component<{ order: string; label?: string; className?: string; children: ReactNode }> {
  list = createRef<HTMLUListElement>()

  override getSnapshotBeforeUpdate(prev: { order: string }) {
    return prev.order !== this.props.order && !prefersCalm() ? Flip.getState([...this.list.current!.children]) : null
  }
  override componentDidUpdate(_: unknown, __: unknown, state: Flip.FlipState | null) {
    if (!state) return
    Flip.from(state, {
      targets: [...this.list.current!.children], simple: true, duration: 0.42, ease: 'power3.inOut',
      onEnter: (rows) => gsap.fromTo(rows, { opacity: 0, x: 26 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out', clearProps: 'opacity,transform' }),
    })
  }
  override componentWillUnmount() {
    const rows = [...this.list.current!.children]
    Flip.killFlipsOf(rows)
    gsap.killTweensOf(rows)
  }
  override render() {
    return <ul ref={this.list} aria-label={this.props.label} className={this.props.className}>{this.props.children}</ul>
  }
}
