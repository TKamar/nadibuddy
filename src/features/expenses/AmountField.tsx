import { useId } from 'react'

/** A big shekel amount. Kept as text: only parseShekels turns it into a number. */
export function AmountField({ label, value, onChange, error, autoFocus }: { label: string; value: string; onChange: (v: string) => void; error?: string | null; autoFocus?: boolean }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      <div dir="ltr" className="expenses-amount">
        <span aria-hidden="true">₪</span>
        <input id={id} inputMode="decimal" autoComplete="off" enterKeyHint="done" placeholder="0" maxLength={14} autoFocus={autoFocus}
          aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
      {error && <p id={`${id}-e`} role="alert" className="mt-1 text-sm font-semibold text-crimson-deep">{error}</p>}
    </div>
  )
}
