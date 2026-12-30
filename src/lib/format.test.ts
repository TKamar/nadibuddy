import { expect, test } from 'vitest'
import { formatMoney, fromLocalInput, toLocalInput } from './format'

test.each([[5000, '₪50'], [123450, '₪1,234.50'], [5, '₪0.05'], [-2500, '-₪25'], [0, '₪0']])('%d', (a, s) => expect(formatMoney(a)).toBe(s))
test.each([['2027-01-15T20:30', '2027-01-15T18:30:00.000Z'], ['2027-07-15T20:30', '2027-07-15T17:30:00.000Z']])('Israel time %s', (local, iso) => {
  expect(fromLocalInput(local)).toBe(iso)
  expect(toLocalInput(iso)).toBe(local)
})
