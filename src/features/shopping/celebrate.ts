import { prefersCalm } from '@/ui/motion'

/** Loaded on the first check, so it is already here (and works without reception) when a category is finished. */
const load = () => import('canvas-confetti').then((m) => m.default)
export const warmUp = () => { if (!prefersCalm()) load().catch(() => {}) }

/** A short burst from a point on the screen. Draws inside the open dialog, if any, so it is not hidden behind it. */
export async function celebrate(colors: string[], from: { x: number; y: number }) {
  if (prefersCalm()) return
  try {
    const confetti = await load()
    const canvas = document.createElement('canvas')
    canvas.className = 'shopping-confetti'
    canvas.setAttribute('aria-hidden', 'true')
    ;(document.querySelector('dialog[open]') ?? document.body).append(canvas)
    const fire = confetti.create(canvas, { resize: true })
    const origin = { x: from.x / window.innerWidth, y: Math.min(0.9, from.y / window.innerHeight) }
    const shared = { colors, origin, startVelocity: 34, gravity: 1.1, ticks: 110, scalar: 1.1 }
    await Promise.all([fire({ ...shared, particleCount: 46, spread: 70, angle: 70 }), fire({ ...shared, particleCount: 46, spread: 70, angle: 110 })])
    canvas.remove()
  } catch { /* offline before it was ever loaded: the stamp is celebration enough */ }
}
