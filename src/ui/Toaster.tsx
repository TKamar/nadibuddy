import { useEffect, useRef } from 'react'
import { dismissToast, useToasts } from './toast'

export function Toaster() {
  const toasts = useToasts()
  const ref = useRef<HTMLDivElement>(null)
  // A popover sits in the top layer, so messages stay visible above an open sheet.
  useEffect(() => {
    const el = ref.current!
    if (el.matches(':popover-open')) el.hidePopover()
    if (toasts.length) el.showPopover()
  }, [toasts])
  return (
    <div ref={ref} popover="manual" className="toaster" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast on-cream ${t.tone === 'bad' ? 'toast-bad' : ''}`}>
          <span className="flex-1">{t.text}</span>
          {t.action && <button type="button" className="tap px-2 font-bold underline underline-offset-4" onClick={() => { t.action!.run(); dismissToast(t.id) }}>{t.action.label}</button>}
        </div>
      ))}
    </div>
  )
}
