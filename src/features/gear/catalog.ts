/** Short ids stored in gear_items.category and gear_items.icon, with what people see. */
export const CATEGORIES = {
  sleep: { label: 'לינה בשטח', tint: '#B79BEE' },
  grill: { label: 'מנגל ומטבח', tint: '#FF7A45' },
  comfort: { label: 'לשבת כמו מלכים', tint: '#7CC4F5' },
  light: { label: 'אור וחשמל', tint: '#FFC145' },
  fun: { label: 'מוזיקה ומשחקים', tint: '#F0557F' },
  safety: { label: 'שלא נצטרך', tint: '#7FE7C4' },
  other: { label: 'כל השאר', tint: '#F6E3C2' },
} as const
export type CategoryId = keyof typeof CATEGORIES
export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[]

export const ICON_LABELS = {
  speaker: 'רמקול', cooler: 'צידנית', chair: 'כיסא', table: 'שולחן', sleepingbag: 'שק שינה', tent: 'אוהל', blanket: 'שמיכה', lights: 'שרשרת אורות', flashlight: 'פנס', charger: 'מטען',
  cards: 'קלפים', guitar: 'גיטרה', ball: 'כדור', firstaid: 'עזרה ראשונה', tongs: 'מלקחיים', knife: 'סכין', box: 'קופסה',
} as const
export type IconId = keyof typeof ICON_LABELS
export const ICON_IDS = Object.keys(ICON_LABELS) as IconId[]

/** Stored ids may come from other pages or older versions, so unknown ones fall back. */
export const asCategory = (id: string): CategoryId => (Object.hasOwn(CATEGORIES, id) ? (id as CategoryId) : 'other')
export const asIcon = (id: string): IconId => (Object.hasOwn(ICON_LABELS, id) ? (id as IconId) : 'box')

export const SUGGESTIONS = ['רמקול', 'צידנית', 'כיסאות מתקפלים', 'שק שינה', 'תאורה', 'משחקי קלפים', 'ערכת עזרה ראשונה', 'אוהל', 'מלקחיים', 'פנס', 'שולחן מתקפל', 'מטען נייד', 'גיטרה', 'סכין טובה', 'שמיכה', 'כדור']

const EMPTY_LINES = [
  'רק אוויר, אבל אוויר איכותי.',
  'הידיים פנויות למחיאות כפיים.',
  '״אני אביא משהו״. המשהו עוד בדרך.',
  'כלום ביד, ביטחון מלא בעיניים.',
  'ציוד בטעינה, אפס אחוז.',
  'בטח שומרים לנו הפתעה. בטח.',
  'נבדקו גם הכיסים. נמצאה קבלה ישנה.',
  'מצב רוח טוב זה גם ציוד, אבל לא יושבים עליו.',
  'מישהו צריך להחזיק את הבירה, אז היד פנויה.',
  'עש אחד. הוא בא לבד.',
  'קלף סודי: תירוץ מעולה.',
  'טביעות אצבע, וזהו.',
]
const hash = (s: string) => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0; return h }
/** The same person always gets the same line. */
export const emptyLine = (memberId: string) => EMPTY_LINES[hash(memberId) % EMPTY_LINES.length]!

export const countLabel = (n: number) => (n === 1 ? 'דבר אחד' : `${n} דברים`)
