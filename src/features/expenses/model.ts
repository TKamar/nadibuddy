/** Pure helpers for this page. Debts and shares themselves always come from src/lib/money.ts. */
import type { Expense, LedgerLine, Share } from '@/lib/money'

export const sumLines = (lines: LedgerLine[]) => lines.reduce((sum, l) => sum + l.agorot, 0)
export const sumAll = (values: Iterable<number>) => [...values].reduce((a, b) => a + b, 0)

/** 123450 -> "1234.50", ready for an input. parseShekels turns it back into the same number. */
export const toInput = (agorot: number) => {
  const rest = agorot % 100
  return `${Math.floor(agorot / 100)}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`
}

/** What remains after paying part of a debt. Negative: the debt turned around. */
export const leftAfter = (debt: number, paid: number) => debt - paid

/** The smallest and largest share; they differ by one agora when the amount doesn't divide evenly. */
export const shareRange = (shares: Share[]) => {
  const all = shares.map((s) => s.agorot)
  return { min: Math.min(...all), max: Math.max(...all) }
}

/** True when every pair is even. Balances alone are not enough: a circle of debts also sums to zero for everyone. */
export function allSettled(memberIds: string[], owes: (a: string, b: string) => number, expenses: Expense[]) {
  // A custom expense whose participants have not arrived yet looks free of charge for a moment.
  const loaded = expenses.every((e) => e.splitMode === 'everyone' || e.participantIds.length > 0)
  return loaded && expenses.length > 0 && memberIds.every((a, i) => memberIds.slice(i + 1).every((b) => owes(a, b) === 0))
}

export type Entry = { kind: 'expense'; at: string; id: string } | { kind: 'repayment'; at: string; id: string }
export const newestFirst = (a: { at: string; id: string }, b: { at: string; id: string }) => Date.parse(b.at) - Date.parse(a.at) || (a.id < b.id ? 1 : -1)

/** The title carried by "#/expenses?new=...", or null. */
export function titleFromHash(hash: string): string | null {
  const m = /^#\/?expenses\?(.*)$/.exec(hash)
  return m && new URLSearchParams(m[1]).get('new') !== null ? new URLSearchParams(m[1]).get('new')!.trim().slice(0, 120) : null
}

/** Keeps a name from reordering its neighbours where <bdi> is impossible: toasts, sheet titles. */
export const iso = (name: string) => `\u2068${name}\u2069`

export const pileSize = (agorot: number) => (agorot >= 50000 ? 4 : agorot >= 20000 ? 3 : agorot >= 5000 ? 2 : 1)

export const reminder = (name: string, amount: string, link: string) =>
  `היי ${name}, כאן הקופה של נדב NadiBuddy 🔥\nיצא שמגיע לי ממך ${amount} על המסיבה. אפשר בהעברה, במזומן או בסטייק באותו שווי.\nכל הפירוט כאן, בלי אותיות קטנות:\n${link}`

