import { useCallback, useEffect, useState } from 'react'
import { useMoney } from '@/data/ledger'
import { useMembers } from '@/data/members'
import { useMe } from '@/data/session'
import { useTable } from '@/data/store'
import { formatMoney } from '@/lib/format'
import { Button, Money, Scene } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { Gate } from '@/ui/states'
import { AllSettled } from './AllSettled'
import { MothWallet } from './art'
import { Balances } from './Balances'
import { ExpenseFormSheet, type Editing } from './ExpenseForm'
import { ExpenseSheet } from './ExpenseSheet'
import './expenses.css'
import { allSettled, titleFromHash } from './model'
import { PairSheet } from './PairSheet'
import { Receipt } from './Receipt'
import { SettleSheet, type Settle } from './SettleSheet'
import { Table, type Toss } from './Table'

export function ExpensesPage() {
  // Every number needs all four tables, so nothing shows until all of them are here.
  const members = useTable('members'), expenses = useTable('expenses'), participants = useTable('expense_participants'), repayments = useTable('repayments')
  const all = [members, expenses, participants, repayments]
  return <Gate of={all.map((t) => t.status)} retry={() => Promise.all(all.map((t) => t.refetch()))}><Content /></Gate>
}

function Content() {
  const me = useMe(), members = useMembers()
  const { memberIds, expenses, repayments, owes, balances } = useMoney()
  const [pair, setPair] = useState<string | null>(null)
  const [settle, setSettle] = useState<Settle | null>(null)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [viewing, setViewing] = useState<string | null>(null)
  const [toss, setToss] = useState<Toss | null>(null)

  // "#/expenses?new=..." comes from the shopping page: open the form once, then clean the address.
  useEffect(() => {
    const read = () => {
      const title = titleFromHash(window.location.hash)
      if (title === null) return
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/expenses`)
      setEditing({ title })
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  const landed = useCallback(() => setToss(null), [])
  const openSettle = (other: string, iOwe: boolean) => { setPair(null); setSettle({ other, iOwe }) }
  const total = balances.get(me) ?? 0
  const nothingYet = !expenses.length && !repayments.length
  const add = <Button onClick={() => setEditing({})}><Icon name="plus" />הוצאתי כסף</Button>
  return (
    <>
      {nothingYet ? (
        <><h1 className="sr-only">החזרים</h1><Scene art={<MothWallet className="expenses-moth" />} title="הארנק משעמם את העש" body="עוד אף אחד לא הוציא שקל. מי שקונה ראשון את הפחמים רושם כאן, והחשבון מתחלק לבד.">{add}</Scene></>
      ) : (
        <div className="expenses-layout">
          <div className="expenses-mine">
            <header className="expenses-head" style={{ '--n': formatMoney(Math.abs(total)).length } as React.CSSProperties}>
              <h1 className="text-6xl">המצב שלי</h1>
              {total ? <><Money agorot={Math.abs(total)} className={`expenses-sum ${total > 0 ? 'text-mint' : 'text-gold'}`} />
                <p className="text-lg">{total > 0 ? 'זה מה שמגיע לך, אחרי שמקזזים הכול' : 'זה מה שנשאר לך להחזיר, אחרי שמקזזים הכול'}</p></>
                : <><span className="expenses-sum">מאופס</span><p className="text-lg">לא מגיע לך ולא ממך. שקט נדיר.</p></>}
              <div className="mt-4">{add}</div>
            </header>
            {!toss && allSettled(memberIds, owes, expenses) ? <AllSettled />
              : members.length === 1 ? <p className="expenses-calm">בינתיים הקלף שלך לבד ליד השולחן. כשיצטרפו עוד, החשבון יתחלק לבד.</p>
              : <Table toss={toss} onOpen={setPair} onSettle={openSettle} onLanded={landed} />}
          </div>
          <div className="expenses-rest"><Balances /><Receipt onOpen={setViewing} /></div>
        </div>
      )}
      <PairSheet other={pair} onClose={() => setPair(null)} onSettle={openSettle} onExpense={(id) => { setPair(null); setViewing(id) }} />
      <SettleSheet settle={settle} onClose={() => setSettle(null)} onToss={(phase, s) => setToss(phase && { ...s, phase })} />
      <ExpenseSheet id={viewing} onClose={() => setViewing(null)} onEdit={(expense) => { setViewing(null); setEditing({ expense }) }} />
      <ExpenseFormSheet editing={editing} onClose={() => setEditing(null)} />
    </>
  )
}
