import { deleteExpense } from '@/data/expenses'
import { useMoney } from '@/data/ledger'
import { useExtras, useMe } from '@/data/session'
import { useTable, type Row } from '@/data/store'
import { splitExpense } from '@/lib/money'
import { Avatar, Button, MemberName, Money } from '@/ui/bits'
import { confirm } from '@/ui/confirm'
import { Icon } from '@/ui/icons'
import { Sheet } from '@/ui/Sheet'
import { toast } from '@/ui/toast'
import { shortDate } from './bits'

type Props = { onClose: () => void; onEdit: (e: Row<'expenses'>) => void }

/** One expense: who paid, and what each person's share is. */
export function ExpenseSheet({ id, ...rest }: { id: string | null } & Props) {
  const expense = useTable('expenses').rows.find((e) => e.id === id)
  return <Sheet open={!!expense} onClose={rest.onClose} title={expense?.title ?? ''}>{expense && <Details expense={expense} {...rest} />}</Sheet>
}

function Details({ expense, onClose, onEdit }: { expense: Row<'expenses'> } & Props) {
  const me = useMe(), extras = useExtras(), { expenses, memberIds } = useMoney()
  const e = expenses.find((x) => x.id === expense.id)
  const shares = e ? splitExpense(e, memberIds) : []
  const remove = async () => {
    if (!(await confirm({ title: 'למחוק את ההוצאה?', body: 'החובות של כל מי שהתחלק בה יחושבו מחדש בלעדיה.', yes: 'למחוק', no: 'להשאיר', danger: true }))) return
    onClose()
    if (!(await deleteExpense(expense.id))) toast('ההוצאה נמחקה, והחשבון חושב מחדש')
  }
  return (
    <>
      <p className="text-lg leading-snug"><MemberName id={expense.payer_id} className="font-bold" /> הוציא <Money agorot={expense.amount_agorot} className="font-bold" />, {shortDate(expense.created_at)}</p>
      {expense.created_by !== expense.payer_id && <p className="text-sm">מי שרשם את זה: <MemberName id={expense.created_by} /></p>}
      <h3 className="mt-5 text-3xl">{expense.split_mode === 'everyone' ? 'מתחלק על כולם' : 'מתחלק על חלק מהחפיסה'}</h3>
      <ul className="expenses-shares">{shares.map((s) => <li key={s.memberId}><Avatar id={s.memberId} size={34} /><span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><MemberName id={s.memberId} /></span><Money agorot={s.agorot} className="font-semibold" /></li>)}</ul>
      {(expense.created_by === me || extras) && (
        <div className="mt-5 flex flex-wrap gap-3"><Button tone="gold" className="flex-1" onClick={() => onEdit(expense)}><Icon name="pencil" />לתקן</Button><Button tone="danger" onClick={remove}><Icon name="trash" />למחוק</Button></div>
      )}
    </>
  )
}
