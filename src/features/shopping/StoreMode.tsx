import { useEffect, useMemo, useRef, useState } from 'react'
import { useMe } from '@/data/session'
import { Button, MemberName, Stamp } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { FullCart } from './Art'
import { FlipList } from './FlipList'
import { CheckBox } from './ItemRow'
import { colorsOf, group, type Item } from './list'
import type { useChecks } from './useChecks'
import { useWakeLock } from './useWakeLock'

/** The supermarket view: the whole screen is one long receipt with only what is left to buy. */
export function StoreMode({ items, checks: { held, toggle }, waiting, onExit, onExpense }: {
  items: Item[]; checks: ReturnType<typeof useChecks>; waiting: number; onExit: (bought: number) => void; onExpense: () => void
}) {
  const me = useMe(), ref = useRef<HTMLDialogElement>(null)
  const [cart, setCart] = useState<string[]>([])
  const awake = useWakeLock(true)
  // Unmounting takes it out of the top layer; calling close() here would fire a late close event.
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal() }, [])
  const groups = useMemo(() => group(items, 'left', me, held).filter((g) => g.shown.length), [items, me, held])
  const left = items.filter((i) => !i.checked).length
  const last = items.find((i) => i.id === cart.at(-1) && i.checked)
  const exit = () => onExit(cart.filter((id) => items.find((i) => i.id === id)?.checked).length)

  const press = (item: Item, at: Element) => {
    setCart((c) => [...c.filter((id) => id !== item.id), ...(item.checked ? [] : [item.id])])
    toggle(item, at)
  }
  return (
    <dialog ref={ref} aria-label="מצב קניות" className="shopping-store on-cream" onCancel={(e) => { e.preventDefault(); exit() }} onClose={exit}>
      <header>
        <p className="flex-1"><b className="font-poster text-6xl leading-none">{left}</b> <span className="text-lg font-semibold">{left === 1 ? 'דבר אחרון' : 'דברים נשארו'}</span>
          <span className="block text-sm" role="status">{waiting ? `אין קליטה. ${waiting === 1 ? 'סימון אחד שמור' : `${waiting} סימונים שמורים`} ויישלחו לבד.` : awake ? 'המסך יישאר דלוק.' : 'נגיעה בשורה, וזה בעגלה.'}</span></p>
        <Button tone="cream" onClick={exit}><Icon name="close" />יציאה</Button>
      </header>
      <div className="shopping-aisles">
        {groups.map((g) => (
          <section key={g.category} aria-label={g.category} style={{ '--stripe': colorsOf(g.category)[0] } as React.CSSProperties}>
            <h2><bdi>{g.category}</bdi></h2>
            <FlipList order={g.shown.map((i) => i.id).join()} label={g.category}>
              {g.shown.map((item) => (
                <li key={item.id} className="shopping-big" data-checked={item.checked || undefined}>
                  <button type="button" role="checkbox" aria-checked={item.checked} onClick={(e) => press(item, e.currentTarget)}>
                    <CheckBox checked={item.checked} />
                    <span className="min-w-0 flex-1">
                      <bdi className="shopping-name block">{item.name}</bdi>
                      {(item.note || item.optional) && <span className="block">{item.optional && <b>אופציונלי{item.note && ', '}</b>}<bdi>{item.note}</bdi></span>}
                      {item.claimed_by && <b className="block text-crimson-deep">{item.claimed_by === me ? 'זה עליך' : <><MemberName id={item.claimed_by} /> כבר על זה</>}</b>}
                    </span>
                    {item.checked ? <Stamp className="shopping-stamp">נקנה</Stamp> : <bdi className="shopping-qty">{item.quantity}</bdi>}
                  </button>
                </li>
              ))}
            </FlipList>
          </section>
        ))}
        {!groups.length && (
          <div className="grid justify-items-center gap-5 py-10 text-center">
            <FullCart className="w-56" /><h2 className="text-6xl">הכול בעגלה</h2>
            <p className="text-lg">עכשיו רק לשרוד את התור בקופה.</p>
            <Button onClick={onExpense}>הוספת הוצאה</Button>
          </div>
        )}
      </div>
      <footer data-on={!!last || undefined} aria-live="polite">
        {last && <><p className="min-w-0 flex-1 truncate">בעגלה: <b><bdi>{last.name}</bdi></b></p><Button tone="cream" onClick={() => press(last, ref.current!)}>ביטול</Button></>}
      </footer>
    </dialog>
  )
}
