import { useId, type Ref } from 'react'

export const isPin = (s: string) => /^\d{4}$/.test(s)

/** Four digits, with the number keyboard on phones. Digits stay visible: they are easier to remember that way. */
export function PinField({ label, value, onChange, error, hint, autoFocus, ref }: { label: string; value: string; onChange: (pin: string) => void; error?: string | null; hint?: string; autoFocus?: boolean; ref?: Ref<HTMLInputElement> }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      <input ref={ref} id={id} className="field text-center font-poster text-4xl font-bold tracking-[.4em] [padding-inline-start:.4em]" dir="ltr" inputMode="numeric" pattern="[0-9]*" autoComplete="off" enterKeyHint="go"
        maxLength={4} placeholder="••••" value={value} autoFocus={autoFocus} aria-invalid={!!error} aria-describedby={`${id}-note`} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} />
      <span id={`${id}-note`} aria-live="polite" className={`mt-1 block text-sm leading-tight ${error ? 'font-semibold text-crimson-deep' : ''}`}>{error ?? hint}</span>
    </div>
  )
}
