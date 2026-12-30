import { useMemo } from 'react'
import { balances, pairwise, type Expense, type Repayment } from '@/lib/money'
import { useMembers } from './members'
import { useTable } from './store'

/** Every number about money in the app comes from here, which only wraps src/lib/money.ts. */
export function useMoney() {
  const members = useMembers()
  const expenseRows = useTable('expenses').rows, participants = useTable('expense_participants').rows, repaymentRows = useTable('repayments').rows
  return useMemo(() => {
    const memberIds = members.map((m) => m.id)
    const byExpense = new Map<string, string[]>()
    for (const p of participants) byExpense.set(p.expense_id, [...(byExpense.get(p.expense_id) ?? []), p.member_id])
    const expenses: Expense[] = expenseRows.map((e) => ({ id: e.id, amountAgorot: e.amount_agorot, payerId: e.payer_id, splitMode: e.split_mode, participantIds: byExpense.get(e.id) ?? [] }))
    const repayments: Repayment[] = repaymentRows.map((r) => ({ id: r.id, from: r.from_member, to: r.to_member, amountAgorot: r.amount_agorot }))
    return { memberIds, expenses, repayments, owes: pairwise(expenses, repayments, memberIds), balances: balances(expenses, repayments, memberIds) }
  }, [members, expenseRows, participants, repaymentRows])
}
