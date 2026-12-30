import { describe, expect, it } from 'vitest'
import { CATEGORIES, columns, findDuplicate, group, nextSort, symbolOf, type Item } from './list'

const item = (id: string, over: Partial<Item> = {}): Item => ({
  id, name: id, category: 'x', quantity: '', note: '', optional: false, sort: 10, checked: false,
  bought_by: null, bought_at: null, claimed_by: null, added_by: null, created_at: '2026-01-01', ...over,
})
const ids = (g: ReturnType<typeof group>) => g.flatMap((x) => x.shown.map((i) => i.id))

describe('shopping list', () => {
  const list = [item('c', { sort: 30, claimed_by: 'me' }), item('a', { checked: true, bought_by: 'me' }), item('b', { sort: 20, optional: true })]
  it('sorts by the list order with bought items last', () => expect(ids(group(list, 'all', 'me'))).toEqual(['b', 'c', 'a']))
  it('filters', () => {
    expect(ids(group(list, 'left', 'me'))).toEqual(['b', 'c'])
    expect(ids(group(list, 'mine', 'me'))).toEqual(['c', 'a'])
    expect(ids(group(list, 'optional', 'me'))).toEqual(['b'])
    expect(group(list, 'optional', 'me')[0]).toMatchObject({ done: 1, all: { length: 3 } })
  })
  it('holds a freshly checked row in place', () => expect(ids(group(list, 'left', 'me', new Map([['a', false]])))).toEqual(['a', 'b', 'c']))
  it('warns about likely duplicates only', () => {
    const names = [item('1', { name: 'מים מינרליים' }), item('2', { name: 'Coca  Cola' }), item('3', { name: 'תה' }), item('4', { name: 'מים' })]
    expect(findDuplicate('מים', names)?.id).toBe('4')
    expect(findDuplicate(' coca cola ', names)?.id).toBe('2')
    expect(findDuplicate('תה ירוק', names)?.id).toBe('3')
    expect(findDuplicate('תהילים', names)).toBeUndefined()
    expect(findDuplicate('גבינה', names)).toBeUndefined()
    expect(findDuplicate(' ', names)).toBeUndefined()
  })
  it('places new items after the seeded ones', () => {
    expect(nextSort(list)).toBe(1010)
    expect(nextSort([item('z', { sort: 1010 })])).toBe(1020)
  })
  it('balances columns and reads category symbols', () => {
    const groups = [4, 17, 7, 7].map((n, c) => group(Array.from({ length: n }, (_, i) => item(`${c}-${i}`, { category: `${c}` })), 'all', 'me')[0]!)
    expect(columns(groups, 3).map((c) => c.map((g) => g.category))).toEqual([['0', '3'], ['1'], ['2']])
    expect(CATEGORIES.map(symbolOf).every(Boolean)).toBe(true)
  })
})
