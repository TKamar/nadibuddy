import { useMemo, useRef, useState } from 'react'
import { saveExpense } from '@/data/expenses'
import { useMoney } from '@/data/ledger'
import { useMembers } from '@/data/members'
import { useMe } from '@/data/session'
import type { Row } from '@/data/store'
import { parseShekels, splitExpense } from '@/lib/money'
import { Avatar, Button, Field, MemberName, Money } from '@/ui/bits'
import { Sheet } from '@/ui/Sheet'
import { toast } from '@/ui/toast'
import { AmountField } from './AmountField'
import { shareRange, toInput } from './model'

/** `expense` edits an existing one; otherwise a new one, optionally with a title from another page. */
export type Editing = { expense?: Row<'expenses'>; title?: string }

export function ExpenseFormSheet({ editing, onClose }: { editing: Editing | null; onClose: () => void }) {
  return <Sheet open={!!editing} onClose={onClose} title={editing?.expense ? 'לתקן הוצאה' : 'הוצאתי כסף'}>{editing && <Form {...editing} onClose={onClose} />}</Sheet>
}

function Form({ expense, title: given = '', onClose }: Editing & { onClose: () => void }) {
  const me = useMe(), members = useMembers(), { memberIds, expenses } = useMoney()
  // Made once when the sheet opens: a double tap or a retry can only ever write this one expense.
  const [id] = useState(() => expense?.id ?? crypto.randomUUID())
  const [text, setText] = useState(expense ? toInput(expense.amount_agorot) : '')
  const [title, setTitle] = useState(expense?.title ?? given)
  const [payerId, setPayer] = useState(expense?.payer_id ?? me)
  const [splitMode, setMode] = useState<'everyone' | 'custom'>(expense?.split_mode ?? 'everyone')
  // Null until someone opens the custom list, which then starts with everyone ticked.
  const [picked, setPicked] = useState<string[] | null>(() => (expense?.split_mode === 'custom' ? expenses.find((e) => e.id === id)?.participantIds ?? null : null))
  const [errors, setErrors] = useState<{ amount?: string; title?: string; people?: string }>({})
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)

  const amount = parseShekels(text)
  const participantIds = useMemo(() => picked ?? memberIds, [picked, memberIds])
  const shares = amount ? splitExpense({ id, amountAgorot: amount, payerId, splitMode, participantIds }, memberIds) : []
  const range = shareRange(shares)

  const save = async () => {
    if (busy.current) return
    const wrong: typeof errors = {}
    if (!amount) wrong.amount = text.trim() ? 'הסכום הזה לא ברור. למשל 120 או 49.90, עד מיליון ש״ח.' : 'כמה זה עלה?'
    if (!title.trim()) wrong.title = 'על מה הכסף? מילה אחת מספיקה.'
    if (splitMode === 'custom' && !participantIds.length) wrong.people = 'מישהו חייב להתחלק בזה. סמנו לפחות קלף אחד.'
    setErrors(wrong)
    if (!amount || wrong.title || wrong.people) return
    busy.current = true; setSaving(true)
    const failed = await saveExpense({ id, title, amountAgorot: amount, payerId, splitMode, participantIds }, me)
    busy.current = false; setSaving(false)
    if (!failed) { onClose(); toast(expense ? 'ההוצאה עודכנה, והחשבון חושב מחדש' : 'נרשם. החשבון כבר התחלק.') }
  }
  const toggle = (who: string) => { setPicked(participantIds.includes(who) ? participantIds.filter((x) => x !== who) : [...participantIds, who]); setErrors({ ...errors, people: undefined }) }

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); void save() }}>
      <AmountField label="כמה?" value={text} error={errors.amount ?? null} autoFocus onChange={(v) => { setText(v); setErrors({ ...errors, amount: undefined }) }} />
      <Field label="על מה?" value={title} maxLength={120} placeholder="פחמים, בירות, מונית…" autoComplete="off" enterKeyHint="done" error={errors.title ?? null} onChange={(e) => { setTitle(e.target.value); setErrors({ ...errors, title: undefined }) }} />
      <label className="block">
        <span className="mb-1 block font-semibold">מי שילם?</span>
        <span className="flex items-center gap-3"><Avatar id={payerId} size={48} />
          <select className="field" value={payerId} onChange={(e) => setPayer(e.target.value)}>{members.map((m) => <option key={m.id} value={m.id}>{m.id === me ? 'אני' : m.display_name}</option>)}</select></span>
      </label>
      <fieldset>
        <legend className="mb-1 font-semibold">על מי זה מתחלק?</legend>
        <div className="expenses-modes">
          {([['everyone', 'כולם'], ['custom', 'רק חלק']] as const).map(([mode, label]) => (
            <label key={mode}><input type="radio" name="split" className="sr-only" checked={splitMode === mode} onChange={() => { setMode(mode); if (mode === 'custom' && !picked) setPicked(memberIds) }} />{label}</label>
          ))}
        </div>
        <p className="mt-2 text-sm">{splitMode === 'everyone' ? 'כולל מי שיצטרף לחפיסה אחר כך. החלוקה תתעדכן לבד.' : 'הרשימה הזאת נשארת קבועה, גם אם יצטרפו עוד קלפים.'}</p>
        {splitMode === 'custom' && (
          <ul className="expenses-pick">
            {members.map((m) => {
              const share = shares.find((s) => s.memberId === m.id)
              return <li key={m.id}><label><input type="checkbox" checked={participantIds.includes(m.id)} onChange={() => toggle(m.id)} /><Avatar id={m.id} size={34} /><span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><MemberName id={m.id} /></span>{share && <Money agorot={share.agorot} className="text-sm font-semibold" />}</label></li>
            })}
          </ul>
        )}
        {errors.people && <p role="alert" className="mt-1 text-sm font-semibold text-crimson-deep">{errors.people}</p>}
      </fieldset>
      <p aria-live="polite" className="expenses-share">
        {shares.length ? <>{range.min === range.max ? <Money agorot={range.min} className="expenses-share-n" /> : <><Money agorot={range.min} className="expenses-share-n" /> או <Money agorot={range.max} className="expenses-share-n" /></>}
          <span>{shares.length === 1 ? 'על קלף אחד' : `לכל אחד מ־${shares.length} הקלפים`}{range.min !== range.max && '. לא מתחלק בדיוק, אז יש מי שמוסיף אגורה'}</span></> : <span>כשיהיה סכום, נראה כאן כמה יוצא לכל אחד.</span>}
      </p>
      <Button className="w-full" busy={saving} onClick={save}>{saving ? 'רושמים…' : expense ? 'לשמור את התיקון' : 'לרשום את ההוצאה'}</Button>
    </form>
  )
}
