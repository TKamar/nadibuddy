import { describe, expect, it } from 'vitest'
import { asCategory, asIcon, emptyLine, SUGGESTIONS } from './catalog'
import { covers, guess, matches, reguess } from './guess'

describe('guess', () => {
  it.each([
    ['רמקול', 'speaker', 'fun'], ['צידנית גדולה', 'cooler', 'grill'], ['3 כיסאות מתקפלים', 'chair', 'comfort'], ['כסא נוח', 'chair', 'comfort'],
    ['שק שינה', 'sleepingbag', 'sleep'], ['שקי שינה', 'sleepingbag', 'sleep'], ['תאורה', 'lights', 'light'], ['משחקי קלפים', 'cards', 'fun'],
    ['ערכת עזרה ראשונה', 'firstaid', 'safety'], ['מלקחיים', 'tongs', 'grill'], ['המנגל של סבא', 'tongs', 'grill'], ['אוהל ל-4', 'tent', 'sleep'],
    ['גיטרה', 'guitar', 'fun'], ['פנס ראש', 'flashlight', 'light'], ['סכין טובה', 'knife', 'grill'], ['שמיכה', 'blanket', 'sleep'], ['JBL ענק', 'speaker', 'fun'],
    ['מטען נייד', 'charger', 'light'], ['קרח', 'cooler', 'grill'], ['שולחן מתקפל', 'table', 'comfort'], ['קוֹפסה', 'box', 'other'], ['', 'box', 'other'],
  ])('%s', (name, icon, category) => expect(guess(name)).toEqual({ icon, category }))

  it('does not trip over look-alike words', () => {
    expect(guess('כדורים נגד כאב ראש').icon).toBe('box')
    expect(guess('אורז').icon).toBe('box')
    expect(guess('סירה מתנפחת').icon).toBe('box')
    expect(guess('כיסוי לגשם').icon).toBe('box')
  })
  it('recognises every quick suggestion', () => SUGGESTIONS.forEach((s) => expect(guess(s).icon, s).not.toBe('box')))
})

it('re-guesses on rename but keeps manual choices', () => {
  expect(reguess({ name: 'רמקול', icon: 'speaker', category: 'fun' }, 'אוהל')).toEqual({ icon: 'tent', category: 'sleep' })
  expect(reguess({ name: 'רמקול', icon: 'ball', category: 'other' }, 'אוהל')).toEqual({ icon: 'ball', category: 'other' })
})
it('falls back on unknown stored ids', () => {
  expect([asIcon('laser'), asIcon('toString'), asIcon('tent')]).toEqual(['box', 'box', 'tent'])
  expect([asCategory('nope'), asCategory('constructor'), asCategory('grill')]).toEqual(['other', 'other', 'grill'])
})
it('hides covered suggestions and searches loosely', () => {
  expect(covers(['רמקול של יוסי'], 'רמקול')).toBe(true)
  expect(covers(['כיסא'], 'כיסאות מתקפלים')).toBe(false)
  expect(matches(' jbl', ['רמקול JBL'])).toBe(true)
  expect(matches('גיטרה', ['רמקול', ''])).toBe(false)
})
it('gives each person one steady line', () => expect(emptyLine('abc')).toBe(emptyLine('abc')))
