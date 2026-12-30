import { useRef, useState, type FormEvent } from 'react'
import { addItem } from '@/data/shopping'
import { useMe } from '@/data/session'
import { Button } from '@/ui/bits'
import { toast } from '@/ui/toast'
import { CATEGORIES, findDuplicate, type Item } from './list'

const LAST = 'nb-shop-last-category'
const remembered = () => { try { return localStorage.getItem(LAST) } catch { return null } }

export function CategoryOptions({ items }: { items: Item[] }) {
  const all = [...new Set([...CATEGORIES, ...items.map((i) => i.category)])]
  return all.map((c) => <option key={c} value={c}>{c}</option>)
}

/** One line to add an item. With `fixed` it sits at the end of that category's receipt and needs no category field. */
export function AddLine({ items, fixed, onDone }: { items: Item[]; fixed?: string; onDone?: () => void }) {
  const me = useMe(), input = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [picked, setPicked] = useState(() => remembered() ?? CATEGORIES[0]!)
  const known = CATEGORIES.includes(picked) || items.some((i) => i.category === picked)
  const category = fixed ?? (known ? picked : CATEGORIES[0]!)
  const twin = findDuplicate(name, items)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const wanted = name.trim()
    input.current?.focus()
    if (!wanted) return
    setName('')
    if (!fixed) toast(`"${wanted}" ברשימה.`)
    if (await addItem({ name: wanted, category }, me)) setName((now) => now || wanted) // give the text back if it was not saved
  }
  return (
    <form onSubmit={submit} className={fixed ? 'shopping-add-here' : 'shopping-add paper grain on-cream'}>
      <label className="shopping-add-name">
        <span className={fixed ? 'sr-only' : 'mb-1 block font-semibold'}>מה חסר?</span>
        <input ref={input} className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} enterKeyHint="done" autoComplete="off" autoFocus={!!fixed}
          placeholder={fixed ? 'מה להוסיף כאן?' : 'למשל: חרדל, אבל הטוב'} aria-describedby={twin ? 'shopping-twin' : undefined}
          onKeyDown={(e) => { if (e.key === 'Escape') onDone?.() }} />
      </label>
      {!fixed && (
        <label className="shopping-add-category">
          <span className="sr-only">קטגוריה</span>
          <select className="field" value={category} onChange={(e) => { setPicked(e.target.value); try { localStorage.setItem(LAST, e.target.value) } catch { /* only a convenience */ } }}><CategoryOptions items={items} /></select>
        </label>
      )}
      <Button type="submit" tone={twin ? 'gold' : 'ember'}>{twin ? 'להוסיף בכל זאת' : 'להוסיף'}</Button>
      <p id="shopping-twin" role="status" className="shopping-twin">{twin && <>כבר יש ברשימה <b><bdi>{twin.name}</bdi></b>{twin.quantity && <> (<bdi>{twin.quantity}</bdi>)</>}{twin.checked && ', וזה אפילו נקנה'}.</>}</p>
    </form>
  )
}
