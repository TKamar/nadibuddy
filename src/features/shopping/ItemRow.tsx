import { useState } from 'react'
import { setClaim } from '@/data/shopping'
import { useMe } from '@/data/session'
import { Avatar, Button, MemberName, Stamp } from '@/ui/bits'
import type { Item } from './list'

/** True until the item is unchecked once: items that were bought before the row appeared show a dry stamp. */
export function useDryStamp(checked: boolean) {
  const [dry, setDry] = useState(checked)
  if (dry && !checked) setDry(false)
  return dry
}

export const CheckBox = ({ checked }: { checked: boolean }) => (
  <svg viewBox="0 0 32 32" width="28" height="28" fill="none" aria-hidden="true" className="shrink-0">
    <path d="M5 6.5 26.5 5l1 21.5L6 27.5 5 6.5Z" fill={checked ? '#B8123F' : '#FFFDF8'} stroke="#16132B" strokeWidth="2.6" strokeLinejoin="round" />
    {checked && <path className="shopping-tick" d="m9.500 16.500 5 5.500 9-12" stroke="#FFF6E5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
)

export function ItemRow({ item, waiting, onToggle, onOpen }: { item: Item; waiting: boolean; onToggle: (item: Item, at: Element) => void; onOpen: (id: string) => void }) {
  const me = useMe(), dry = useDryStamp(item.checked)
  const mine = item.claimed_by === me
  return (
    <li className="shopping-row" data-checked={item.checked || undefined} data-dry={dry || undefined}>
      <button type="button" role="checkbox" aria-checked={item.checked} aria-label={`${item.name}: נקנה`} className="shopping-check" onClick={(e) => onToggle(item, e.currentTarget)}>
        <CheckBox checked={item.checked} />
      </button>
      <button type="button" className="shopping-text" onClick={() => onOpen(item.id)}>
        <span className="sr-only">פרטים ועריכה: </span>
        <span className="shopping-line">
          <bdi className="shopping-name">{item.name}</bdi>
          {item.quantity && !item.checked && <span className="shopping-tail"><i className="shopping-leader" /><bdi className="shopping-qty">{item.quantity}</bdi></span>}
        </span>
        {!item.checked && (item.optional || item.note) && <span className="shopping-note">{item.optional && <b>אופציונלי{item.note && ', '}</b>}<bdi>{item.note}</bdi></span>}
        {item.checked
          ? <span className="shopping-note">{waiting ? 'נשמר אצלך, מחכה לקליטה' : <>קנייה של <MemberName id={item.bought_by} /></>}</span>
          : waiting ? <span className="shopping-note">הביטול מחכה לקליטה</span> : item.claimed_by && !mine && <span className="shopping-note font-semibold"><MemberName id={item.claimed_by} /> על זה</span>}
      </button>
      <span className="shopping-slot">
        {item.checked ? <Stamp className="shopping-stamp">נקנה</Stamp>
          : item.claimed_by && !mine ? <Avatar id={item.claimed_by} size={36} />
          : <Button tone="cream" aria-pressed={mine} aria-label={mine ? `לשחרר: ${item.name}` : `אני על זה: ${item.name}`} className="shopping-claim" onClick={() => setClaim(item.id, mine ? null : me)}>{mine ? 'עליי!' : 'אני על זה'}</Button>}
      </span>
    </li>
  )
}
