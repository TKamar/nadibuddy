import { expect, test } from 'vitest'
import { parseHash } from './router'

test.each([
  ['', { page: 'home' }],
  ['#/', { page: 'home' }],
  ['#/rides', { page: 'rides' }],
  ['#/nonsense', { page: 'home' }],
  ['#/join/abc', { page: 'join', code: 'abc' }],
  ['#/join/abc/xyz', { page: 'join', code: 'abc', adminCode: 'xyz' }],
  ['#/join', { page: 'home' }],
])('%s', (hash, route) => expect(parseHash(hash)).toEqual(route))
