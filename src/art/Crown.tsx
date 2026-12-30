import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { prefersCalm } from '@/ui/motion'
import { SvgCrown } from './SvgCrown'

const Crown3D = lazy(() => import('@/crown3d/Crown3D'))

function canRender3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }
  if (prefersCalm() || nav.connection?.saveData || /2g|3g/.test(nav.connection?.effectiveType ?? '')) return false
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return false
  return typeof WebGL2RenderingContext !== 'undefined'
}
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  override render() { return this.state.failed ? null : this.props.children }
}

/** The drawn crown first; once the page is idle and the device can handle it, the real 3D one takes its place. */
export function Crown({ className = '' }: { className?: string }) {
  const [phase, setPhase] = useState<'svg' | 'loading' | 'live'>('svg')
  useEffect(() => {
    if (!canRender3D()) return
    const start = () => setPhase('loading')
    let idle = 0
    const timer = setTimeout(() => { if ('requestIdleCallback' in window) idle = requestIdleCallback(start, { timeout: 3000 }); else start() }, 1800)
    return () => { clearTimeout(timer); if (idle) cancelIdleCallback(idle) }
  }, [])
  return (
    <div className={`relative ${className}`}>
      <SvgCrown className={`w-full transition-opacity duration-300 ${phase === 'live' ? 'opacity-0' : ''}`} />
      {phase !== 'svg' && (
        // wider than the drawing so the turning points are never clipped
        <div className={`pointer-events-none absolute inset-x-[-22%] top-[-34%] bottom-[-26%] transition-opacity duration-300 ${phase === 'live' ? '' : 'opacity-0'}`}>
          <Quiet><Suspense fallback={null}><Crown3D onReady={() => setPhase('live')} onFail={() => setPhase('svg')} /></Suspense></Quiet>
        </div>
      )}
    </div>
  )
}
