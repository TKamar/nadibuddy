/** All money maths. Integer agorot only; pure functions, so every device shows the same numbers. */
export type Expense = {
  id: string
  amountAgorot: number
  payerId: string
  /** "everyone" follows the current member list, so later joiners are included. */
  splitMode: 'everyone' | 'custom'
  participantIds: string[]
}
export type Repayment = { id: string; from: string; to: string; amountAgorot: number }
export type Share = { memberId: string; agorot: number }
/** One reason inside "a owes b". Positive adds to a's debt, negative reduces it. */
export type LedgerLine = { kind: 'expense' | 'repayment'; id: string; agorot: number }

/** Equal split. Leftover agorot go one each to the first participants by id. */
export function splitExpense(e: Expense, memberIds: string[]): Share[] {
  const people = [...new Set(e.splitMode === 'everyone' ? memberIds : e.participantIds)].sort()
  if (!people.length) return []
  const base = Math.floor(e.amountAgorot / people.length), extra = e.amountAgorot % people.length
  return people.map((memberId, i) => ({ memberId, agorot: base + (i < extra ? 1 : 0) }))
}

/** Every reason why a owes b (or b owes a). The lines sum exactly to pairwise(a, b). */
export function explainPair(a: string, b: string, expenses: Expense[], repayments: Repayment[], memberIds: string[]): LedgerLine[] {
  const lines: LedgerLine[] = []
  for (const e of expenses) {
    const debtor = e.payerId === b ? a : e.payerId === a ? b : null
    const share = debtor && splitExpense(e, memberIds).find((s) => s.memberId === debtor)?.agorot
    if (share) lines.push({ kind: 'expense', id: e.id, agorot: debtor === a ? share : -share })
  }
  for (const r of repayments) {
    if (r.from === a && r.to === b) lines.push({ kind: 'repayment', id: r.id, agorot: -r.amountAgorot })
    if (r.from === b && r.to === a) lines.push({ kind: 'repayment', id: r.id, agorot: r.amountAgorot })
  }
  return lines
}

/** Returns owes(a, b): what a owes b. Negative means b owes a. */
export function pairwise(expenses: Expense[], repayments: Repayment[], memberIds: string[]): (a: string, b: string) => number {
  const net = new Map<string, number>()
  const add = (from: string, to: string, n: number) => {
    if (from === to) return
    net.set(`${from}>${to}`, (net.get(`${from}>${to}`) ?? 0) + n)
    net.set(`${to}>${from}`, (net.get(`${to}>${from}`) ?? 0) - n)
  }
  for (const e of expenses) for (const s of splitExpense(e, memberIds)) add(s.memberId, e.payerId, s.agorot)
  for (const r of repayments) add(r.from, r.to, -r.amountAgorot)
  return (a, b) => net.get(`${a}>${b}`) || 0
}

/** Positive: the group owes this person. Always sums to zero. */
export function balances(expenses: Expense[], repayments: Repayment[], memberIds: string[]): Map<string, number> {
  const owes = pairwise(expenses, repayments, memberIds)
  return new Map(memberIds.map((id) => [id, memberIds.reduce((sum, other) => sum + owes(other, id), 0)]))
}

/** Parses what people type into agorot without floats. Null when it isn't a sensible positive amount. */
export function parseShekels(input: string): number | null {
  let s = input.replace(/[₪\s\u200E\u200F]/g, '')
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s)) s = s.replace(/,/g, '')
  const m = /^(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(s)
  if (!m) return null
  const agorot = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'))
  return agorot > 0 && agorot <= 100_000_000 ? agorot : null
}
