import type { FormEvent } from 'react'
import { deleteItem, editItem, haveAtHome, setClaim, type Edit } from '@/data/shopping'
import { useExtras, useMe } from '@/data/session'
import { cleanName } from '@/lib/names'
import { Button, Field, MemberName } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { Sheet } from '@/ui/Sheet'
import { toast } from '@/ui/toast'
import { CategoryOptions } from './AddLine'
import type { Item } from './list'

export function ItemSheet({ item, items, onClose }: { item: Item | undefined; items: Item[]; onClose: () => void }) {
  return <Sheet open={!!item} onClose={onClose} title="פרטי הפריט">{item && <Form key={item.id} item={item} items={items} onClose={onClose} />}</Sheet>
}

function Form({ item, items, onClose }: { item: Item; items: Item[]; onClose: () => void }) {
  const me = useMe(), extras = useExtras(), mine = item.claimed_by === me
  const save = async (form: HTMLFormElement) => {
    const data = new FormData(form), text = (key: string) => cleanName(String(data.get(key) ?? ''))
    const next = { name: text('name'), quantity: text('quantity'), note: text('note'), category: String(data.get('category')), optional: data.has('optional') }
    if (!next.name) return toast('צריך שם. גם "הדבר ההוא" זה שם.', { tone: 'bad' })
    // send only what changed, so two people editing different fields don't undo each other
    const change = Object.fromEntries(Object.entries(next).filter(([k, v]) => item[k as keyof Edit] !== v)) as Edit
    if (!Object.keys(change).length || !(await editItem(item.id, change))) onClose()
  }
  return (
    <form id="shopping-edit" className="grid gap-4" onSubmit={(e: FormEvent<HTMLFormElement>) => e.preventDefault()}>
      <Field label="מה קונים" name="name" defaultValue={item.name} maxLength={120} required autoComplete="off" />
      <Field label="כמה" name="quantity" defaultValue={item.quantity} maxLength={60} placeholder="למשל: 2 חבילות" autoComplete="off" />
      <Field label="הערה" name="note" defaultValue={item.note} maxLength={200} placeholder="איזה סוג, איפה קונים, על מה לא מתפשרים" autoComplete="off" />
      <label className="block"><span className="mb-1 block font-semibold">קטגוריה</span><select name="category" className="field" defaultValue={item.category}><CategoryOptions items={items} /></select></label>
      <label className="tap flex items-center gap-3 font-semibold"><input type="checkbox" name="optional" defaultChecked={item.optional} className="size-6 accent-crimson-deep" />אופציונלי, המסיבה תשרוד גם בלי</label>
      <Button type="submit" onClick={() => save(document.getElementById('shopping-edit') as HTMLFormElement)}>לשמור</Button>
      <div className="shopping-actions">
        {!item.checked && <Button tone="gold" onClick={() => { onClose(); void haveAtHome(item, me) }}><Icon name="home" />יש לי בבית</Button>}
        {!item.checked && (!item.claimed_by || mine) && <Button tone="cream" onClick={() => setClaim(item.id, mine ? null : me)}>{mine ? 'לשחרר, לא עליי' : 'אני על זה'}</Button>}
        {extras && !item.checked && item.claimed_by && !mine && <Button tone="cream" onClick={() => setClaim(item.id, null)}>לשחרר לאחרים</Button>}
        <Button tone="danger" onClick={() => { onClose(); void deleteItem(item, me) }}><Icon name="trash" />למחוק</Button>
      </div>
      {!item.checked && <p className="text-sm">"יש לי בבית" מעביר את זה לרשימת הציוד שלך, ואף אחד לא קונה סתם.</p>}
      {item.added_by && <p className="text-sm">נוסף לרשימה על ידי <MemberName id={item.added_by} className="font-semibold" /></p>}
    </form>
  )
}
