import type { ReactNode } from 'react'
import { CardBack } from '@/art/CardBack'
import { NoSignal } from '@/art/Scenes'
import { useOnline, type Status } from '@/data/store'
import { Button, Scene } from './bits'

/** Loading: face-down cards being dealt. */
export const Dealing = ({ label = 'מחלקים קלפים…' }: { label?: string }) => (
  <div role="status" className="grid place-items-center gap-6 py-16">
    <div className="dealing" aria-hidden="true">{[0, 1, 2].map((i) => <CardBack key={i} style={{ '--i': i } as React.CSSProperties} />)}</div>
    <p className="font-poster text-4xl">{label}</p>
  </div>
)

/** Renders children once a table is ready; otherwise the designed loading, offline or error screen. */
export function Gate({ of, retry, children }: { of: Status[]; retry: () => unknown; children: ReactNode }) {
  if (of.includes('offline'))
    return <Scene art={<NoSignal />} title="אין קליטה ביער" body="לא הצלחנו להביא את הקלפים. כשתחזור הקליטה הם יגיעו לבד."><Button onClick={retry}>לנסות שוב</Button></Scene>
  if (of.includes('error'))
    return <Scene art={<NoSignal />} title="נשרף לנו משהו" body="השרת לא ענה כמו שצריך. שום דבר לא נמחק."><Button onClick={retry}>לנסות שוב</Button></Scene>
  if (of.includes('loading')) return <Dealing />
  return <>{children}</>
}

export function OfflineBar() {
  return useOnline() ? null : <p role="status" className="offline-bar">אין קליטה. מה שרואים כאן נכון לפעם האחרונה שהייתה.</p>
}
