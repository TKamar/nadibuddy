/** Shared by the TypeScript and SQL tests so both sides agree on who is the same person. */
export const SAME_NAME: [string, string][] = [
  ['דני', ' דני '],
  ['Dani Cohen', 'dani   COHEN'],
  ['דני', '\u200Fדני\u200E'],
  ['דני כהן', 'דני\u00A0כהן'],
  ['יוסי', '\u2067יוסי\u2069'],
]
export const DIFFERENT_NAME: [string, string][] = [['דני', 'דנה'], ['דני כ', 'דני כהן']]
