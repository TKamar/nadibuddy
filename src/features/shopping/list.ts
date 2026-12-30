import type { Row } from '@/data/store'
import { nameKey } from '@/lib/names'

export type Item = Row<'shopping_items'>
export type Filter = 'all' | 'left' | 'mine' | 'optional'
export type Group = { category: string; all: Item[]; shown: Item[]; done: number }

/** The categories of the original list, exactly as stored. They stay available after their last item is deleted. */
export const CATEGORIES = [
  '🥩 בשר ועוף (סה"כ כ-4 עד 4.5 ק"ג)', "🥙 פיתות, צ'יפס וסלטים", '🌶️ רטבים ותבלינים', '🥤 שתייה קלה ואלכוהול',
  '🔥 גחלים וציוד למנגל', '🍽️ חד-פעמי וניקיון', '☕ ארוחת בוקר (למחרת)',
]
/** [main, accent]: used for the receipt's stripe, its piece on the skewer and its confetti. */
const COLORS: [string, string][] = [
  ['#E8255B', '#FF8A5C'], ['#4FB58F', '#7FE7C4'], ['#FF5A1F', '#FFC145'], ['#FFC145', '#FFF6E5'],
  ['#8A7BB8', '#FF5A1F'], ['#F6E3C2', '#7FE7C4'], ['#B8703F', '#FFC145'],
]
export function colorsOf(category: string): [string, string] {
  const known = CATEGORIES.indexOf(category)
  return COLORS[known >= 0 ? known : [...category].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length]!
}
/** The symbol a category's text starts with, if any. */
export const symbolOf = (category: string) => category.match(/^\p{Extended_Pictographic}\uFE0F?/u)?.[0] ?? ''

const bySort = (a: Item, b: Item) => a.sort - b.sort || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)

/**
 * Groups items into receipts, bought ones last. `held` keeps an item where it was for a moment after a tap,
 * so the stamp lands before the row moves.
 */
export function group(items: Item[], filter: Filter, me: string, held: ReadonlyMap<string, boolean> = new Map()): Group[] {
  const placed = (i: Item) => held.get(i.id) ?? i.checked
  const show = (i: Item) => filter === 'all' || (filter === 'left' ? !placed(i) : filter === 'optional' ? i.optional : i.claimed_by === me || i.bought_by === me || held.has(i.id))
  const map = new Map<string, Item[]>()
  for (const item of [...items].sort(bySort)) map.set(item.category, [...(map.get(item.category) ?? []), item])
  return [...map].map(([category, all]) => ({
    category, all, done: all.filter((i) => i.checked).length,
    shown: all.filter(show).sort((a, b) => Number(placed(a)) - Number(placed(b))),
  }))
}

/** Splits receipts into columns of similar height. Based on full categories, so filtering never moves a receipt sideways. */
export function columns(groups: Group[], count: number): Group[][] {
  const cols = Array.from({ length: count }, () => ({ height: 0, list: [] as Group[] }))
  for (const g of groups) {
    const col = cols.reduce((low, c) => (c.height < low.height ? c : low))
    col.list.push(g)
    col.height += g.all.length + 3
  }
  return cols.map((c) => c.list)
}

/** An item that is probably the same thing: equal names first, then one name containing the other. */
export function findDuplicate(name: string, items: Item[]): Item | undefined {
  const key = nameKey(name)
  if (key.length < 2) return undefined
  const contains = (a: string, b: string) => (b.length > 2 ? a.includes(b) : a.split(/[\s/,]+/).includes(b))
  return items.find((i) => nameKey(i.name) === key) ?? items.find((i) => {
    const other = nameKey(i.name)
    return contains(other, key) || contains(key, other)
  })
}

export const nextSort = (items: Item[]) => Math.max(1000, ...items.map((i) => i.sort)) + 10
