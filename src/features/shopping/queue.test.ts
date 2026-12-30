import { describe, expect, it } from 'vitest'
import { drop, EMPTY, enqueue, missing, overlay, parse, retryDelay, settle, split, worthRetrying } from './queue'

const row = (id: string, over = {}) => ({ id, checked: false, bought_by: null, bought_at: null, claimed_by: null, ...over })
const pita = { id: 'a', name: 'פיתות' }, ice = { id: 'b', name: 'קרח' }

describe('check queue', () => {
  it('keeps only the final state of an item', () => {
    const q = enqueue(enqueue(EMPTY, pita, true, 'me', 10), pita, false, 'me', 20)
    expect(Object.keys(q)).toEqual(['a'])
    expect(q.a).toMatchObject({ checked: false, at: 20 })
  })
  it('shows a waiting check as bought by me and clears the claim', () => {
    const [a, b] = overlay([row('a', { claimed_by: 'dana' }), row('b')], enqueue(EMPTY, pita, true, 'me', 10))
    expect(a).toMatchObject({ checked: true, bought_by: 'me', claimed_by: null })
    expect(b).toMatchObject({ checked: false, bought_by: null })
  })
  it('shows a waiting uncheck', () => {
    expect(overlay([row('a', { checked: true, bought_by: 'dana' })], enqueue(EMPTY, pita, false, 'me', 1))[0]).toMatchObject({ checked: false, bought_by: null })
  })
  it('does not take the credit from someone who bought it first', () => {
    expect(overlay([row('a', { checked: true, bought_by: 'dana' })], enqueue(EMPTY, pita, true, 'me', 1))[0]!.bought_by).toBe('dana')
  })
  it('keeps a tap made while the previous one was being sent, even in the same millisecond', () => {
    const sent = enqueue(enqueue(EMPTY, pita, true, 'me', 10), ice, true, 'me', 10)
    const now = enqueue(sent, pita, false, 'me', 10)
    expect(settle(now, sent)).toEqual({ a: now.a })
  })
  it('groups by state and spots deleted items', () => {
    const q = enqueue(enqueue(EMPTY, pita, true, 'me', 1), ice, false, 'me', 2)
    expect(split(q)).toEqual([{ checked: true, ids: ['a'] }, { checked: false, ids: ['b'] }])
    expect(split(EMPTY)).toEqual([])
    expect(missing(q, ['b'])).toEqual(['a'])
    expect(drop(q, ['a'])).toEqual({ b: q.b })
  })
  it('survives a reload and ignores damaged storage', () => {
    const q = enqueue(EMPTY, pita, true, 'me', 1)
    expect(parse(JSON.stringify(q))).toEqual(q)
    for (const bad of [null, '', '{', '[]', 'null', '{"a":null}', '{"a":{"checked":"yes"}}']) expect(parse(bad)).toEqual({})
  })
  it('retries trouble but not refusals, with growing pauses', () => {
    expect([0, 401, 500, 503].every(worthRetrying)).toBe(true)
    expect([400, 403, 404].some(worthRetrying)).toBe(false)
    expect([1, 2, 3, 20].map(retryDelay)).toEqual([3000, 6000, 12000, 60000])
  })
})
