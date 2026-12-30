import { useRef, useState } from 'react'
import { addRepayment, undoRepayment } from '@/data/expenses'
import { useMoney } from '@/data/ledger'
import { useMe } from '@/data/session'
import { formatMoney } from '@/lib/format'
import { parseShekels } from '@/lib/money'
import { Button, MemberName, Money } from '@/ui/bits'
import { Sheet } from '@/ui/Sheet'
import { toast } from '@/ui/toast'
import { AmountField } from './AmountField'
import { useName } from './bits'
import { iso, leftAfter, toInput } from './model'

export type Settle = { other: string; iOwe: boolean }
type Props = { onClose: () => void; onToss: (phase: 'held' | 'fly' | null, settle: Settle) => void }

export function SettleSheet({ settle, ...rest }: { settle: Settle | null } & Props) {
  const name = useName()
  return <Sheet open={!!settle} onClose={rest.onClose} title={settle ? `${settle.iOwe ? 'שילמתי ל־' : 'קיבלתי מ־'}${iso(name(settle.other))}` : ''}>{settle && <Form settle={settle} {...rest} />}</Sheet>
}

function Form({ settle, onClose, onToss }: { settle: Settle } & Props) {
  const me = useMe(), name = useName(), { owes } = useMoney()
  const { other, iOwe } = settle
  const [from, to] = iOwe ? [me, other] : [other, me]
  const debt = owes(from, to)
  const [id] = useState(() => crypto.randomUUID()) // once per opened sheet, so a retry can't pay twice
  const [text, setText] = useState(() => (debt > 0 ? toInput(debt) : ''))
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  const amount = parseShekels(text)

  const save = async () => {
    if (busy.current) return
    if (!amount) return setError('צריך סכום, למשל 50 או 49.90')
    busy.current = true; setSaving(true); setError(null)
    onToss('held', settle)
    const failed = await addRepayment({ id, from, to, amountAgorot: amount }, me)
    busy.current = false; setSaving(false)
    if (failed) { onToss(null, settle); return setError(failed.message) }
    onClose()
    onToss('fly', settle)
    toast(iOwe ? `נרשם ששילמת ל־${iso(name(other))} ${formatMoney(amount)}` : `נרשם שקיבלת מ־${iso(name(other))} ${formatMoney(amount)}`,
      { undo: () => void undoRepayment(id).then((e) => { if (!e) toast('בוטל. החוב חזר לשולחן.') }) })
  }
  const left = amount && leftAfter(debt, amount)
  return (
    <form onSubmit={(e) => { e.preventDefault(); void save() }}>
      <AmountField label="כמה עבר מיד ליד?" value={text} error={error} onChange={(v) => { setText(v); setError(null) }} />
      {/* While saving, the debt already includes this payment, so the hint would be about the wrong number. */}
      <p aria-live="polite" className="mt-3 min-h-12 leading-snug">
        {saving ? 'רושמים…' : debt <= 0 ? <b className="text-crimson-deep">לפי החשבון כבר אין פה חוב. אולי ההחזר הזה כבר נרשם?</b>
          : left === null ? <>החוב המלא הוא <Money agorot={debt} />. אפשר גם להחזיר רק חלק.</>
          : left === 0 ? 'זה כל החוב. אחרי זה אתם מאופסים.'
          : left > 0 ? <>אחרי זה יישארו עוד <Money agorot={left} />.</>
          : <b className="text-crimson-deep">זה יותר מהחוב. אם זה בכוונה, אין בעיה: {iOwe ? <>אחרי זה <MemberName id={other} /> חייב לך</> : <>אחרי זה אתה חייב ל־<MemberName id={other} /></>} <Money agorot={Math.abs(left)} />.</b>}
      </p>
      <Button className="mt-4 w-full" busy={saving} onClick={save}>{iOwe ? 'שילמתי, לרשום' : 'קיבלתי, לרשום'}</Button>
      <p className="mt-3 text-center text-sm">כאן רק רושמים. הכסף עצמו עובר ביניכם.</p>
    </form>
  )
}
