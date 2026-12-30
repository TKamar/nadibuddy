import { useMoney } from '@/data/ledger'
import { useMembers } from '@/data/members'
import { useMe } from '@/data/session'
import { Avatar, MemberName, Money } from '@/ui/bits'
import { Signed } from './bits'
import { sumAll } from './model'

/** Everyone on one rope: whoever is owed money pulls to one side, whoever owes pulls to the other. */
export function Balances() {
  const me = useMe(), members = useMembers(), { balances } = useMoney()
  const most = Math.max(1, ...[...balances.values()].map(Math.abs))
  return (
    <section>
      <h2 className="text-6xl">המצב של כולם</h2>
      <div aria-hidden="true" className="expenses-poles"><span>צריכים לשלם</span><span>צריכים לקבל</span></div>
      <ul className="expenses-rope">
        {members.map((m) => {
          const b = balances.get(m.id) ?? 0
          return (
            <li key={m.id}>
              <Avatar id={m.id} size={38} />
              <span className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]"><MemberName id={m.id} />{m.id === me && ' (הקלף שלך)'}</span>
              {b ? <Signed agorot={b} className={`text-lg font-bold ${b > 0 ? 'text-mint' : 'text-gold'}`} /> : <span className="opacity-80">מאופס</span>}
              <span aria-hidden="true" className="expenses-track"><i data-side={b > 0 ? 'plus' : 'minus'} style={{ transform: `scaleX(${Math.abs(b) / most})` }} /></span>
            </li>
          )
        })}
      </ul>
      <p className="mt-4">כל המספרים ביחד יוצאים <Money agorot={sumAll(balances.values())} className="font-bold" />. ככה יודעים שאף שקל לא נפל לגחלים.</p>
    </section>
  )
}
