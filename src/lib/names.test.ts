import { expect, test } from 'vitest'
import { DIFFERENT_NAME, SAME_NAME } from './names.cases'
import { cleanName, nameKey } from './names'

test.each(SAME_NAME)('%j is %j', (a, b) => expect(nameKey(a)).toBe(nameKey(b)))
test.each(DIFFERENT_NAME)('%j is not %j', (a, b) => expect(nameKey(a)).not.toBe(nameKey(b)))
test('invisible-only names are empty', () => expect(cleanName(' \u200F ')).toBe(''))
