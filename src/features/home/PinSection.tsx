import { useState } from 'react'
import type { AppError } from '@/data/errors'
import { setPin, useHasPin } from '@/data/session'
import { Button } from '@/ui/bits'
import { isPin, PinField } from '@/ui/PinField'
import { toast } from '@/ui/toast'

/** Changes the code that opens a card on another device: mine, or a friend's who forgot theirs. */
export function PinSection({ friendId }: { friendId?: string }) {
  const missing = useHasPin() === false && !friendId
  const [asked, setOpen] = useState(false), open = asked || missing
  const [pin, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const save = async () => {
    if (!isPin(pin)) return setError('צריך בדיוק 4 ספרות.')
    try { await setPin(pin, friendId); toast(friendId ? 'הקוד הוחלף. עכשיו צריך להעביר אותו לבעל הקלף.' : missing ? 'הקוד נשמר. איתו נכנסים מעכשיו' : 'הקוד האישי הוחלף'); setOpen(false); setValue('') } catch (e) { setError((e as AppError).message) }
  }
  if (!open) return <Button tone="cream" className="w-full" onClick={() => setOpen(true)}>{friendId ? 'לתת קוד אישי חדש' : 'להחליף קוד אישי'}</Button>
  return (
    <div className="rounded-xl p-3 ring-2 ring-ink">
      <PinField label={missing ? 'בוחרים קוד אישי, 4 ספרות' : 'קוד אישי חדש, 4 ספרות'} value={pin} error={error} hint="איתו נכנסים לקלף מטלפון אחר" autoFocus={!missing} onChange={(v) => { setValue(v); setError(null) }} />
      <div className="mt-3 flex gap-3"><Button className="flex-1" onClick={save}>{missing ? 'לשמור את הקוד' : 'להחליף'}</Button>{!missing && <Button tone="cream" onClick={() => { setOpen(false); setValue(''); setError(null) }}>ביטול</Button>}</div>
    </div>
  )
}
