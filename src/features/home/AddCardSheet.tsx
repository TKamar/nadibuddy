import { useState, type FormEvent } from 'react'
import type { AppError } from '@/data/errors'
import { addMember } from '@/data/members'
import { cleanName } from '@/lib/names'
import { Field } from '@/ui/bits'
import { isPin, PinField } from '@/ui/PinField'
import { Sheet } from '@/ui/Sheet'
import { toast } from '@/ui/toast'

export function AddCardSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <Sheet open={open} onClose={onClose} title="קלף חדש">{open && <AddCard onClose={onClose} />}</Sheet>
}

function AddCard({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState(''), [pin, setPin] = useState(''), [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ on: 'name' | 'pin'; text: string } | null>(null)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!cleanName(name)) return setError({ on: 'name', text: 'צריך שם על הקלף.' })
    if (!isPin(pin)) return setError({ on: 'pin', text: 'צריך בדיוק 4 ספרות.' })
    setBusy(true)
    try { await addMember(name, pin); toast('הקלף בחפיסה. נשאר להעביר את הקוד לבעל הקלף.'); onClose() } catch (err) {
      const { code, message } = err as AppError
      setError({ on: code.endsWith('pin') ? 'pin' : 'name', text: code === 'name_taken' ? 'השם הזה כבר בחפיסה.' : message })
    }
    setBusy(false)
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <Field label="השם על הקלף" value={name} maxLength={40} error={error?.on === 'name' ? error.text : null} onChange={(e) => { setName(e.target.value); setError(null) }} />
      <PinField label="קוד אישי, 4 ספרות" value={pin} error={error?.on === 'pin' ? error.text : null} hint="אפשר להחליף אותו אחר כך מתוך הקלף" onChange={(v) => { setPin(v); setError(null) }} />
      <button type="submit" className="btn w-full" aria-busy={busy}>להוסיף לחפיסה</button>
    </form>
  )
}
