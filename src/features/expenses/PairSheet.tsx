import { useMoney } from '@/data/ledger'
import { useMe } from '@/data/session'
import { useTable } from '@/data/store'
import { formatMoney, whatsappUrl } from '@/lib/format'
import { explainPair } from '@/lib/money'
import { Button, MemberName, Money } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { Sheet } from '@/ui/Sheet'
import { shortDate, Signed, useName } from './bits'
import { iso, newestFirst, reminder, sumLines } from './model'

type Props = { onClose: () => void; onSettle: (id: string, iOwe: boolean) => void; onExpense: (id: string) => void }

/** Every expense and repayment behind one line of "my status", adding up to exactly that number. */
export function PairSheet({ other, ...rest }: { other: string | null } & Props) {
  const name = useName()
  return <Sheet open={!!other} onClose={rest.onClose} title={other ? `החשבון עם ${iso(name(other))}` : ''}>{other && <Pair other={other} {...rest} />}</Sheet>
}

function Pair({ other, onSettle, onExpense }: { other: string } & Props) {
  const me = useMe(), name = useName(), { owes, expenses, repayments, memberIds } = useMoney()
  const expenseRows = useTable('expenses').rows, repaymentRows = useTable('repayments').rows
  const iOwe = owes(me, other) > 0
  // Read from the side that owes, so the total is the same positive number as on the table.
  const [debtor, creditor] = iOwe ? [me, other] : [other, me]
  const lines = explainPair(debtor, creditor, expenses, repayments, memberIds)
  const total = sumLines(lines)
  const rows = lines.map((l) => {
    const e = l.kind === 'expense' ? expenseRows.find((x) => x.id === l.id) : undefined
    const r = l.kind === 'repayment' ? repaymentRows.find((x) => x.id === l.id) : undefined
    return { ...l, e, r, at: (e ?? r)?.created_at ?? '' }
  }).sort(newestFirst)
  return (
    <>
      {rows.length === 0 && <p className="text-lg">אין ביניכם שום הוצאה משותפת. בינתיים.</p>}
      <ul className="expenses-why-list">
        {rows.map(({ id, e, r, agorot, at }) => (
          <li key={id}>
            <span className="min-w-0 flex-1">
              {e && <><button type="button" className="expenses-link" onClick={() => onExpense(id)}><bdi dir="rtl">{e.title}</bdi></button>
                <span className="block text-sm">{e.payer_id === me ? <>הכסף יצא ממך: <Money agorot={e.amount_agorot} />. זה החלק של <MemberName id={other} /></> : <><MemberName id={e.payer_id} /> הוציא <Money agorot={e.amount_agorot} />. זה החלק שלך</>}</span></>}
              {r && <><b>החזר</b><span className="block text-sm"><MemberName id={r.from_member} /> שילם ל־<MemberName id={r.to_member} />, {shortDate(at)}</span></>}
            </span>
            <Signed agorot={agorot} className="text-lg font-bold" />
          </li>
        ))}
      </ul>
      {rows.length > 0 && (
        <p className="expenses-total"><span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{total === 0 ? 'יוצא שאתם מאופסים' : iOwe ? <>אתה חייב ל־<MemberName id={other} /></> : <><MemberName id={other} /> חייב לך</>}</span><Money agorot={total} className="text-5xl leading-none" /></p>
      )}
      {total !== 0 && (
        <div className="mt-5 flex flex-wrap gap-3">
          <Button className="flex-1" onClick={() => onSettle(other, iOwe)}>{iOwe ? 'שילמתי' : 'קיבלתי'}</Button>
          {!iOwe && <a className="btn btn-cream flex-1 whitespace-nowrap" target="_blank" rel="noreferrer noopener"
            href={whatsappUrl(reminder(name(other), formatMoney(total), `${window.location.origin}${import.meta.env.BASE_URL}#/expenses`))}><Icon name="share" />תזכורת בוואטסאפ</a>}
        </div>
      )}
    </>
  )
}
