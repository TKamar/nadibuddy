import { asIcon, type CategoryId, type IconId } from './catalog'

type Rule = [icon: IconId, category: CategoryId, words: string]

/**
 * First match wins, so specific phrases come before general ones. Words match from their start and may carry a
 * one-letter Hebrew prefix (ה, ו, ב, ל, מ, ש). A trailing "!" means the whole word, for stems that begin unrelated words.
 */
const RULES: Rule[] = [
  ['firstaid', 'safety', 'עזרה ראשונה|פלסטר|תחבוש|תרופ|אקמול|אדויל|נורופן|יוד!|first aid'],
  ['box', 'safety', 'מטף|קרם הגנה|דוחה יתושים|נגד יתושים|יתושים|אלכוג׳ל'],
  ['sleepingbag', 'sleep', 'שק שינה|שקי שינה|שק״ש|שקש!|sleeping bag'],
  ['blanket', 'sleep', 'שמיכ|כרית|כריות|מזרן|מזרון|מזרנ|מזרונ|סדין|פוך!|blanket|pillow'],
  ['tent', 'sleep', 'אוהל|אהל|צילי|גזיבו|ערסל|tent'],
  ['guitar', 'fun', 'גיטר|יוקל|דרבוק|כלי נגינה|guitar'],
  ['cards', 'fun', 'קלף|קלפים|קלפי|פוקר|טאקי|משחק|שש בש|שש-בש|שחמט|קוביות(?! קרח)|cards'],
  ['ball', 'fun', 'כדור!|כדורגל|כדורסל|כדורעף|מטקות|פריזבי|ball'],
  ['speaker', 'fun', 'רמקול|בידורית|קריוקי|מיקרופון|מוזיק|speaker|jbl'],
  ['flashlight', 'light', 'פנס|flashlight'],
  ['lights', 'light', 'תאורה|אורות|מנור|נורות|נורה|נרות|שרשרת אור|lights'],
  ['charger', 'light', 'מטען|מטענ|סוללה|סוללות|פאוור|כבל|מאריך|מפצל|גנרטור|power ?bank|charger'],
  ['cooler', 'grill', 'צידני|קרח!|קרחון|קרחונ|מקרר|cooler'],
  ['tongs', 'grill', 'מלקח|מנגל|גריל|פחם|פחמים|נפנף|שיפוד|רשת!|מצית|גפרור|גזייה|גזיה|כירה|כיריים|סיר!|סירים|מחבת|פינג׳אן|פינג\'אן|קומקום|bbq|grill'],
  ['knife', 'grill', 'סכין|סכינ|אולר|לדרמן|קרש חיתוך|פותחן|חולץ|knife'],
  ['chair', 'comfort', 'כיסא|כסא|כיסאות|כסאות|ספסל|פוף!|פופים|מחצלת|מחצלאות|chair'],
  ['table', 'comfort', 'שולחן|שולחנ|table'],
  ['box', 'grill', 'צלחות|כוסות|סכו״ם|סכום!|מפיות|קערה|קערות|נייר כסף|שקיות'],
]

const normalize = (s: string) => s.toLowerCase().replace(/[\u0591-\u05C7]/g, '').replace(/["״”“]/g, '״').replace(/['’‘`]/g, '׳').replace(/\s+/g, ' ').trim()
const compiled = RULES.map(([icon, category, words]) => {
  const stems = normalize(words).split('|').map((w) => (w.endsWith('!') ? `${w.slice(0, -1)}(?!\\p{L})` : w))
  return { icon, category, test: new RegExp(`(?:^|[^\\p{L}])[הובלמש]?(?:${stems.join('|')})`, 'u') }
})

/** Picks the illustration and category for a gear name. */
export function guess(name: string): { icon: IconId; category: CategoryId } {
  const text = normalize(name)
  const hit = compiled.find((r) => r.test.test(text))
  return hit ? { icon: hit.icon, category: hit.category } : { icon: 'box', category: 'other' }
}

/** After a rename, keeps an icon or category someone chose by hand and re-guesses the rest. */
export function reguess(before: { name: string; icon: string; category: string }, name: string) {
  const old = guess(before.name), next = guess(name)
  return {
    icon: asIcon(before.icon) === old.icon ? next.icon : before.icon,
    category: before.category === old.category ? next.category : before.category,
  }
}

/** Whether a suggestion is already covered by something on the list. */
export const covers = (names: string[], suggestion: string) => names.some((n) => normalize(n).includes(normalize(suggestion)))

/** Case- and niqqud-insensitive search over any of the texts. */
export function matches(query: string, texts: string[]) {
  const q = normalize(query)
  return !q || texts.some((t) => normalize(t).includes(q))
}
