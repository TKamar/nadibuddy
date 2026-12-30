import { useEffect, useRef } from 'react'
import { createCrown, type CrownScene } from './scene'

/** Loaded lazily by art/Crown.tsx. Renders only while on screen; tells the parent when to show it or to give up. */
export default function Crown3D({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    // A canvas can't get a new context after forceContextLoss, so each mount makes its own element.
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
    const host = ref.current!.parentElement!
    host.append(canvas)
    let crown: CrownScene
    try { crown = createCrown(canvas) } catch { canvas.remove(); onFail(); return }
    let frame = 0, visible = false, ready = false, slow = 0, last = 0
    let tx = 0, ty = 0, x = 0, y = 0
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      // Too heavy for this phone: go back to the drawn crown.
      if (ready && last && now - last > 50 && now - last < 1000) { if (++slow > 45) return stop(true) } else if (slow) slow -= 0.5
      last = now
      x += (tx - x) * 0.09; y += (ty - y) * 0.09
      const t = now / 1000
      crown.render(0.1 + y * 0.38 + Math.sin(t * 0.9) * 0.03, x * 0.95 + Math.sin(t * 0.55) * 0.42, 0.03 * Math.sin(t * 0.8), Math.sin(t * 1.4) * 0.045)
      if (!ready) { ready = true; onReady() }
    }
    const play = () => { cancelAnimationFrame(frame); last = 0; if (visible && !document.hidden) frame = requestAnimationFrame(draw) }
    const stop = (failed: boolean) => { cancelAnimationFrame(frame); clean(); if (failed) onFail() }
    const point = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 320)); ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 420)) }
    const lost = (e: Event) => { e.preventDefault(); stop(true) }
    const sizes = new ResizeObserver(() => { if (canvas.clientWidth) crown.resize(canvas.clientWidth, canvas.clientHeight) })
    const seen = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; play() })
    sizes.observe(canvas); seen.observe(canvas)
    window.addEventListener('pointermove', point, { passive: true })
    document.addEventListener('visibilitychange', play)
    canvas.addEventListener('webglcontextlost', lost)
    let cleaned = false
    function clean() {
      if (cleaned) return
      cleaned = true
      sizes.disconnect(); seen.disconnect()
      window.removeEventListener('pointermove', point); document.removeEventListener('visibilitychange', play); canvas.removeEventListener('webglcontextlost', lost)
      crown.dispose(); canvas.remove()
    }
    return () => { cancelAnimationFrame(frame); clean() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref} hidden />
}
