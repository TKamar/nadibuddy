import { describe, expect, test } from 'vitest'
import { balances, explainPair, pairwise, parseShekels, splitExpense, type Expense, type Repayment } from './money'

const all = ['A', 'B', 'C', 'D']
const expense = (id: string, shekels: number, payerId: string, participantIds?: string[]): Expense => ({
  id, amountAgorot: shekels * 100, payerId, splitMode: participantIds ? 'custom' : 'everyone', participantIds: participantIds ?? [],
})
const spec = [expense('e1', 400, 'A'), expense('e2', 100, 'B'), expense('e3', 90, 'C', ['A', 'C', 'D'])]

describe('four organisers', () => {
  test('pairwise debts', () => {
    const owes = pairwise(spec, [], all)
    expect([owes('B', 'A'), owes('C', 'A'), owes('D', 'A'), owes('C', 'B'), owes('D', 'B'), owes('D', 'C')])
      .toEqual([7500, 7000, 10000, 2500, 2500, 3000])
    expect(owes('A', 'B')).toBe(-7500)
  })
  test('balances', () => {
    expect(Object.fromEntries(balances(spec, [], all))).toEqual({ A: 24500, B: -2500, C: -6500, D: -15500 })
  })
  test('repaying makes a pair even, and a later joiner flips it', () => {
    const paid: Repayment[] = [{ id: 'r1', from: 'D', to: 'A', amountAgorot: 10000 }]
    expect(pairwise(spec, paid, all)('D', 'A')).toBe(0)
    const five = [...all, 'E']
    expect(splitExpense(spec[0]!, five).map((s) => s.agorot)).toEqual([8000, 8000, 8000, 8000, 8000])
    expect(splitExpense(spec[1]!, five).map((s) => s.agorot)).toEqual([2000, 2000, 2000, 2000, 2000])
    expect(pairwise(spec, paid, five)('A', 'D')).toBe(2000)
  })
})

describe('splitting', () => {
  test('100 shekels three ways', () => {
    expect(splitExpense(expense('x', 100, 'A'), ['C', 'A', 'B'])).toEqual([
      { memberId: 'A', agorot: 3334 }, { memberId: 'B', agorot: 3333 }, { memberId: 'C', agorot: 3333 },
    ])
  })
  test('member order does not matter', () => {
    const e = expense('x', 100, 'A')
    expect(splitExpense(e, ['C', 'B', 'A'])).toEqual(splitExpense(e, ['A', 'B', 'C']))
  })
  test('the payer can be left out', () => {
    const e = expense('x', 50, 'A', ['B', 'C'])
    expect(pairwise([e], [], all)('B', 'A')).toBe(2500)
    expect(balances([e], [], all).get('A')).toBe(5000)
  })
})

test('random parties always add up', () => {
  let seed = 7
  const rnd = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n }
  for (let round = 0; round < 300; round++) {
    const ids = Array.from({ length: 2 + rnd(19) }, (_, i) => `m${i}`)
    const pick = () => ids[rnd(ids.length)]!
    const expenses: Expense[] = Array.from({ length: rnd(12) }, (_, i) => {
      const some = ids.filter(() => rnd(2))
      return { id: `e${i}`, amountAgorot: 1 + rnd(99999), payerId: pick(), splitMode: some.length ? 'custom' : 'everyone', participantIds: some }
    })
    const repayments: Repayment[] = Array.from({ length: rnd(8) }, (_, i) => ({ id: `r${i}`, from: pick(), to: pick(), amountAgorot: 1 + rnd(9999) })).filter((r) => r.from !== r.to)
    for (const e of expenses) expect(splitExpense(e, ids).reduce((s, x) => s + x.agorot, 0)).toBe(e.amountAgorot)
    const owes = pairwise(expenses, repayments, ids), bal = balances(expenses, repayments, ids)
    expect([...bal.values()].reduce((a, b) => a + b, 0)).toBe(0)
    for (const a of ids) {
      expect(ids.reduce((s, b) => s + (a === b ? 0 : owes(b, a)), 0)).toBe(bal.get(a))
      for (const b of ids) if (a !== b) expect(explainPair(a, b, expenses, repayments, ids).reduce((s, l) => s + l.agorot, 0)).toBe(owes(a, b))
    }
  }
})

test.each([
  ['100', 10000], ['12.5', 1250], ['12,50', 1250], ['1,234.56', 123456], ['1,234', 123400], ['₪ 40', 4000], ['0.1', 10], ['19.99', 1999],
  ['', null], ['0', null], ['-5', null], ['abc', null], ['1.234', null], ['1.2.3', null], ['99999999', null],
])('parseShekels(%j) = %j', (input, out) => expect(parseShekels(input)).toBe(out))
