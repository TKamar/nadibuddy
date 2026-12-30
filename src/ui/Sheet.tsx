import { useEffect, useId, useRef, type PointerEvent, type ReactNode } from 'react'
import { Icon } from './icons'

/**
 * A card slid up from the bottom edge (centred on desktop). Native <dialog>: focus trap, Esc and inert background for free.
 * Drag the handle down, or flick it, to close.
 */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const drag = useRef<{ y: number; last: number; t: number; v: number } | null>(null)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) { d.style.translate = ''; d.showModal() } else if (!open && d.open) d.close()
  }, [open])

  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, last: e.clientY, t: e.timeStamp, v: 0 }
    ref.current!.style.transitionDuration = '0s'
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    d.v = (e.clientY - d.last) / Math.max(1, e.timeStamp - d.t)
    d.last = e.clientY; d.t = e.timeStamp
    const dy = e.clientY - d.y
    ref.current!.style.translate = `0 ${dy > 0 ? dy : dy / 6}px`
  }
  const up = () => {
    const d = drag.current, el = ref.current!
    if (!d) return
    drag.current = null
    el.style.transitionDuration = ''
    if (d.last - d.y > el.offsetHeight * 0.35 || d.v > 0.6) onClose()
    el.style.translate = ''
  }
  return (
    <dialog ref={ref} aria-labelledby={id} className="sheet on-cream" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      {open && (
        <div className="sheet-body">
          <div className="sheet-handle" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <h2 id={id} className="flex-1 text-4xl">{title}</h2>
            <button type="button" aria-label="סגירה" onClick={onClose} className="tap -m-2 grid place-items-center rounded-lg active:scale-95"><Icon name="close" /></button>
          </div>
          <div className="sheet-scroll">{children}</div>
        </div>
      )}
    </dialog>
  )
}
