import { useSyncExternalStore } from 'react'
import { Button } from './bits'
import { Sheet } from './Sheet'

type Ask = { title: string; body?: string; yes: string; no?: string; danger?: boolean }
let current: (Ask & { done: (ok: boolean) => void }) | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Asks a yes/no question in a sheet: `if (await confirm({ title, yes: 'להחליף רכב' })) ...` */
export function confirm(ask: Ask): Promise<boolean> {
  current?.done(false)
  return new Promise((resolve) => {
    current = { ...ask, done: (ok) => { current = null; emit(); resolve(ok) } }
    emit()
  })
}

export function ConfirmHost() {
  const ask = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => current)
  return (
    <Sheet open={!!ask} onClose={() => ask?.done(false)} title={ask?.title ?? ''}>
      {ask?.body && <p className="text-lg leading-snug">{ask.body}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button tone={ask?.danger ? 'danger' : 'ember'} className="flex-1" onClick={() => ask?.done(true)}>{ask?.yes}</Button>
        <Button tone="cream" onClick={() => ask?.done(false)}>{ask?.no ?? 'לא, עזבו'}</Button>
      </div>
    </Sheet>
  )
}
