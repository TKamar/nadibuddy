import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { Face } from '@/art/Face'
import { SvgCrown } from '@/art/SvgCrown'
import { useCrownedDriver, useMemberMap } from '@/data/members'
import { formatMoney } from '@/lib/format'

type Tone = 'ember' | 'gold' | 'cream' | 'ghost' | 'danger'
const TONE: Record<Tone, string> = { ember: '', gold: 'btn-gold', cream: 'btn-cream', ghost: 'btn-ghost', danger: 'btn-danger' }

/** `busy` blocks a second press while an async action runs. Async onClick handlers get this automatically. */
export function Button({ tone = 'ember', className = '', onClick, busy, children, ...rest }: { tone?: Tone; busy?: boolean; onClick?: () => unknown } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'>) {
  const [running, setRunning] = useState(false)
  const waiting = busy || running
  return (
    <button type="button" className={`btn ${TONE[tone]} ${className}`} aria-busy={waiting || undefined} {...rest}
      onClick={onClick && (() => {
        if (waiting) return
        const r = onClick()
        if (r instanceof Promise) { setRunning(true); void r.finally(() => setRunning(false)) }
      })}>
      {children}
    </button>
  )
}

export function Field({ label, hint, error, className = '', ...rest }: { label: string; hint?: string; error?: string | null } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-semibold">{label}</span>
      <input className="field" aria-invalid={!!error} {...rest} />
      {error ? <span role="alert" className="mt-1 block text-sm font-semibold text-crimson-deep">{error}</span> : hint && <span className="mt-1 block text-sm opacity-75">{hint}</span>}
    </label>
  )
}

/** A person's name, isolated for mixed-direction text, with the crown when they drive the groom. Use this for every name. */
export function MemberName({ id, className }: { id: string | null | undefined; className?: string }) {
  const member = useMemberMap().get(id ?? '')
  const crowned = useCrownedDriver() === id && !!id
  return (
    <span className={className}>
      <bdi>{member?.display_name ?? 'קלף אבוד'}</bdi>
      {crowned && <SvgCrown role="img" aria-hidden={false} aria-label="מסיע את חתן השמחה" className="ms-1 inline-block w-[1.35em] align-[-0.1em]" />}
    </span>
  )
}

export function Avatar({ id, size = 44, className = '' }: { id: string | null | undefined; size?: number; className?: string }) {
  const m = useMemberMap().get(id ?? '')
  return <Face id={id ?? 'none'} color={m?.color ?? 'gold'} accessory={m?.accessory ?? 'none'} width={size} height={size} className={`shrink-0 rounded-[22%] ring-2 ring-ink ${className}`} />
}

/** Money never wraps or reorders inside Hebrew text. */
export const Money = ({ agorot, className = '' }: { agorot: number; className?: string }) => <bdi dir="ltr" className={`money whitespace-nowrap ${className}`}>{formatMoney(agorot)}</bdi>

/** Inked rubber stamp, e.g. "נקנה". Mount it to play the hit. */
export const Stamp = ({ children, className = '' }: { children: ReactNode; className?: string }) => <span className={`stamp ${className}`}>{children}</span>

/** Empty, error and offline screens. `art` is original SVG artwork. */
export function Scene({ art, title, body, children }: { art?: ReactNode; title: string; body?: ReactNode; children?: ReactNode }) {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center py-8 text-center">
      {art && <div className="mb-5 w-44">{art}</div>}
      <h2 className="text-6xl">{title}</h2>
      {body && <p className="mt-3 text-lg leading-snug text-cream/90">{body}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </section>
  )
}
