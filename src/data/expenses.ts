import { supabase } from './client'
import type { AppError } from './errors'
import { getRows, optimistic, refetch, type Row } from './store'

/** `id` is made once, when the sheet opens. Every retry carries the same id, so it can only ever be one expense. */
export type ExpenseDraft = {
  id: string
  title: string
  amountAgorot: number
  payerId: string
  splitMode: 'everyone' | 'custom'
  participantIds: string[]
}
export type RepaymentDraft = { id: string; from: string; to: string; amountAgorot: number }

export const saveArgs = (d: ExpenseDraft) => ({
  p_id: d.id,
  p_title: d.title.trim(),
  p_amount_agorot: d.amountAgorot,
  p_payer_id: d.payerId,
  p_split_mode: d.splitMode,
  p_participant_ids: d.splitMode === 'custom' ? d.participantIds : [],
})

export const saveExpense = (d: ExpenseDraft, me: string) =>
  optimistic({
    expenses: (rows) => {
      const old = rows.find((r) => r.id === d.id)
      const next: Row<'expenses'> = {
        id: d.id, title: d.title.trim(), amount_agorot: d.amountAgorot, payer_id: d.payerId, split_mode: d.splitMode,
        created_by: old?.created_by ?? me, created_at: old?.created_at ?? new Date().toISOString(),
      }
      return old ? rows.map((r) => (r.id === d.id ? next : r)) : [...rows, next]
    },
    expense_participants: (rows) => [
      ...rows.filter((r) => r.expense_id !== d.id),
      ...(d.splitMode === 'custom' ? d.participantIds.map((member_id) => ({ expense_id: d.id, member_id })) : []),
    ],
  }, () => supabase.rpc('save_expense', saveArgs(d)))

export const deleteExpense = (id: string) =>
  optimistic({
    expenses: (rows) => rows.filter((r) => r.id !== id),
    expense_participants: (rows) => rows.filter((r) => r.expense_id !== id),
  }, () => supabase.rpc('delete_expense', { p_id: id }))

/** Null when recorded. A retry after a lost answer finds its own row already there, which counts as success. */
export async function addRepayment(d: RepaymentDraft, me: string): Promise<AppError | null> {
  const row = { id: d.id, from_member: d.from, to_member: d.to, amount_agorot: d.amountAgorot }
  const error = await optimistic({
    repayments: (rows) => [...rows.filter((r) => r.id !== d.id), { ...row, created_by: me, created_at: new Date().toISOString() }],
    // created_by is set by the database, so it is not sent although the generated type asks for it.
  }, () => supabase.from('repayments').insert(row as never), { quiet: (e) => e.code === '23505' })
  if (error?.code !== '23505') return error
  await refetch('repayments')
  const saved = getRows('repayments').find((r) => r.id === d.id)
  if (saved?.amount_agorot === d.amountAgorot) return null
  return { ...error, code: 'already_recorded', message: 'ההחזר כבר נרשם קודם, עם סכום אחר. אפשר לבטל אותו ברשימה למטה.' }
}

export const undoRepayment = (id: string) =>
  optimistic({ repayments: (rows) => rows.filter((r) => r.id !== id) }, () => supabase.from('repayments').delete().eq('id', id))
