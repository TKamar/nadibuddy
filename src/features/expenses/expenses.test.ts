import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { explainPair, pairwise, parseShekels, type Expense } from '@/lib/money'
import { device, freshDb } from '../../../supabase/tests/db'
import { allSettled, sumLines, titleFromHash, toInput } from './model'

/** A stand-in for the Supabase client that talks to a real Postgres and can lose the answer after the write went through. */
const net = vi.hoisted(() => ({ loseAnswers: 0, as: null as null | ((sql: string, params?: unknown[]) => Promise<unknown[]>) }))
vi.mock('@/data/client', () => {
  const send = async (sql: string, params: unknown[] = []) => {
    try {
      const data = await net.as!(sql, params)
      if (!sql.startsWith('select *') && net.loseAnswers > 0) { net.loseAnswers--; throw new TypeError('Failed to fetch') }
      return { data, error: null }
    } catch (e) { return { data: null, error: e } }
  }
  const named = (args: Record<string, unknown>, sep: string) => Object.keys(args).map((k, i) => (sep ? `${k} ${sep} $${i + 1}` : `$${i + 1}`)).join(', ')
  return { supabase: {
    rpc: (fn: string, args: Record<string, unknown>) => send(`/* rpc */ select public.${fn}(${named(args, '=>')})`, Object.values(args)),
    from: (table: string) => ({
      select: () => {
        const keys: string[] = []
        const query = {
          order: (key: string) => { keys.push(key); return query },
          // Like the real server: never more than 1,000 rows, whatever was asked for.
          range: (from: number, to: number) => send(`select * from public.${table} order by ${keys.join(', ')} limit ${Math.min(to - from + 1, 1000)} offset ${from}`),
        }
        return query
      },
      insert: (row: Record<string, unknown>) => send(`insert into public.${table} (${Object.keys(row).join(', ')}) values (${named(row, '')})`, Object.values(row)),
      delete: () => ({ eq: (_: string, id: string) => send(`delete from public.${table} where id = $1`, [id]) }),
    }),
  } }
})
vi.stubGlobal('navigator', { onLine: true })

const { addRepayment, deleteExpense, saveExpense, undoRepayment } = await import('@/data/expenses')
const { getRows, refetch } = await import('@/data/store')

let db: Awaited<ReturnType<typeof freshDb>>, me: string, friend: string
const count = async (table: string) => (await db.query(`select * from public.${table}`)).rows.length
beforeAll(async () => {
  db = await freshDb()
  const a = await device(db, 'Dana Levi'), b = await device(db, 'יוסי')
  net.as = a.as; me = a.id; friend = b.id
}, 60_000)
afterAll(() => db.close())
beforeEach(async () => { net.loseAnswers = 0; await db.exec('delete from public.expenses; delete from public.repayments'); await refetch('expenses'); await refetch('repayments') })

const draft = (over = {}) => ({ id: crypto.randomUUID(), title: 'פחמים', amountAgorot: 12345, payerId: me, splitMode: 'everyone' as const, participantIds: [], ...over })

test('a double tap writes one expense', async () => {
  const d = draft()
  expect(await Promise.all([saveExpense(d, me), saveExpense(d, me)])).toEqual([null, null])
  expect(await count('expenses')).toBe(1)
  expect(getRows('expenses')).toHaveLength(1)
})
test('a retry after the answer was lost writes one expense, with the latest details', async () => {
  const d = draft({ splitMode: 'custom', participantIds: [me, friend] })
  net.loseAnswers = 1
  expect((await saveExpense(d, me))?.offline).toBe(true)
  expect(await count('expenses')).toBe(1) // it did reach the database
  expect(await saveExpense({ ...d, amountAgorot: 5000, participantIds: [friend] }, me)).toBeNull()
  expect(getRows('expenses').map((e) => Number(e.amount_agorot))).toEqual([5000])
  expect(getRows('expense_participants').map((p) => p.member_id)).toEqual([friend])
  expect(await deleteExpense(d.id)).toBeNull()
  expect([await count('expenses'), await count('expense_participants')]).toEqual([0, 0])
})
test('a repayment retry pays once and says so when the amount differs', async () => {
  const r = { id: crypto.randomUUID(), from: me, to: friend, amountAgorot: 700 }
  net.loseAnswers = 1
  expect((await addRepayment(r, me))?.offline).toBe(true)
  expect(await addRepayment(r, me)).toBeNull()
  expect(await count('repayments')).toBe(1)
  expect((await addRepayment({ ...r, amountAgorot: 900 }, me))?.code).toBe('already_recorded')
  expect(await undoRepayment(r.id)).toBeNull()
  expect(await count('repayments')).toBe(0)
})

test('tables longer than one server page load completely', async () => {
  await db.query('insert into public.repayments (id, from_member, to_member, amount_agorot, created_by) select gen_random_uuid(), $1, $2, 100, $1 from generate_series(1, 2300)', [me, friend])
  await refetch('repayments')
  expect(new Set(getRows('repayments').map((r) => r.id)).size).toBe(2300)
})

test('the breakdown adds up from either side', () => {
  const ids = ['a', 'b', 'c']
  const expenses: Expense[] = [
    { id: '1', amountAgorot: 10000, payerId: 'a', splitMode: 'everyone', participantIds: [] },
    { id: '2', amountAgorot: 501, payerId: 'b', splitMode: 'custom', participantIds: ['a', 'b'] },
  ]
  const repayments = [{ id: 'r', from: 'b', to: 'a', amountAgorot: 1000 }], owes = pairwise(expenses, repayments, ids)
  expect(sumLines(explainPair('b', 'a', expenses, repayments, ids))).toBe(owes('b', 'a'))
  expect(sumLines(explainPair('a', 'b', expenses, repayments, ids))).toBe(owes('a', 'b'))
})
test('settled means every pair is even, not just every balance', () => {
  const ids = ['a', 'b', 'c'], pay = (id: string, payerId: string, p: string): Expense => ({ id, amountAgorot: 100, payerId, splitMode: 'custom', participantIds: [p] })
  const circle = [pay('1', 'a', 'b'), pay('2', 'b', 'c'), pay('3', 'c', 'a')]
  expect(allSettled(ids, pairwise(circle, [], ids), circle)).toBe(false)
  expect(allSettled(ids, pairwise([], [], ids), [])).toBe(false)
  const half = [{ ...pay('1', 'a', 'b'), participantIds: [] }] // participants still on their way
  expect(allSettled(ids, pairwise(half, [], ids), half)).toBe(false)
  const own = [pay('1', 'a', 'a')]
  expect(allSettled(ids, pairwise(own, [], ids), own)).toBe(true)
})
test('prefilled amounts survive the round trip', () => {
  for (const n of [1, 10, 99, 100, 4990, 123450, 100_000_000]) expect(parseShekels(toInput(n))).toBe(n)
})
test.each([
  [`#/expenses?new=${encodeURIComponent('בשר & 50% + פחמים?')}`, 'בשר & 50% + פחמים?'], ['#/expenses?new=', ''], ['#/expenses', null], ['#/gear?new=x', null],
])('titleFromHash(%j)', (hash, out) => expect(titleFromHash(hash)).toBe(out))
