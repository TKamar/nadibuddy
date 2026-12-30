import { useState } from 'react'
import { undoRepayment } from '@/data/expenses'
import { useMe, useExtras } from '@/data/session'
import { useTable } from '@/data/store'
import { MemberName, Money } from '@/ui/bits'
import { confirm } from '@/ui/confirm'
import { toast } from '@/ui/toast'
import { Chip } from './art'
import { CHIP, shortDate } from './bits'
import { newestFirst } from './model'

/** Everything that happened with money, on one long till receipt. Newest first. */
export function Receipt({ onOpen }: { onOpen: (id: string) => void }) {
  const me = useMe(), extras = useExtras()
  const [whole, setWhole] = useState(false)
  const expenses = useTable('expenses').rows, repayments = useTable('repayments').rows, participants = useTable('expense_participants').rows
  const entries = [
    ...expenses.map((e) => ({ kind: 'expense' as const, at: e.created_at, id: e.id, e })),
    ...repayments.map((r) => ({ kind: 'repayment' as const, at: r.created_at, id: r.id, r })),
  ].sort(newestFirst)

  const undo = async (id: string) => {
    if (!(await confirm({ title: 'לבטל את ההחזר?', body: 'הוא יימחק, והחוב יחזור לשולחן כאילו לא קרה כלום.', yes: 'לבטל את ההחזר', no: 'להשאיר', danger: true }))) return
    if (!(await undoRepayment(id))) toast('ההחזר בוטל. החוב חזר לשולחן.')
  }
  return (
    <section className="expenses-receipt on-cream">
      <h2 className="text-center text-6xl">הקבלה</h2>
      <p className="mb-3 text-center">כל שקל שיצא, מהחדש לישן</p>
      <ul>
        {entries.slice(0, whole ? undefined : FIRST).map((x) => x.kind === 'expense' ? (
          <li key={x.id}>
            <button type="button" className="expenses-line" onClick={() => onOpen(x.id)}>
              <span className="min-w-0 flex-1">
                <b className="block text-lg leading-tight [overflow-wrap:anywhere]"><bdi dir="rtl">{x.e.title}</bdi></b>
                <span className="text-sm"><MemberName id={x.e.payer_id} /> על חשבון {x.e.split_mode === 'everyone' ? 'כולם' : countLabel(participants.filter((p) => p.expense_id === x.id).length)}, {shortDate(x.at)}</span>
              </span>
              <Money agorot={x.e.amount_agorot} className="text-lg font-bold" />
            </button>
          </li>
        ) : (
          <li key={x.id} className="expenses-line">
            <Chip fill={CHIP.owed} className="size-7 shrink-0" />
            <span className="min-w-0 flex-1 text-sm leading-snug [overflow-wrap:anywhere]"><b className="text-base">החזר: </b><MemberName id={x.r.from_member} /> שילם ל־<MemberName id={x.r.to_member} />, {shortDate(x.at)}
              {(extras || x.r.from_member === me || x.r.to_member === me) && <button type="button" className="expenses-undo" onClick={() => void undo(x.id)}>לבטל את ההחזר</button>}</span>
            <Money agorot={x.r.amount_agorot} className="text-lg font-bold" />
          </li>
        ))}
      </ul>
      {!whole && entries.length > FIRST && <button type="button" className="tap mt-3 w-full font-semibold underline underline-offset-4" onClick={() => setWhole(true)}>לגלגל את הקבלה עד הסוף, עוד {entries.length - FIRST}</button>}
      <p className="mt-5 text-center font-poster text-3xl leading-none">תודה, ובתיאבון</p>
    </section>
  )
}

const FIRST = 12
const countLabel = (n: number) => (n === 1 ? 'קלף אחד' : `${n} קלפים`)
