import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { startCheckQueue, useShoppingItems } from '@/data/shopping'
import { useMe } from '@/data/session'
import { useOnline } from '@/data/store'
import { Button, Scene } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { prefersCalm } from '@/ui/motion'
import { Gate } from '@/ui/states'
import { toast } from '@/ui/toast'
import { AddLine } from './AddLine'
import { EmptyCart, FullCart } from './Art'
import { ItemSheet } from './ItemSheet'
import { columns, group, type Filter } from './list'
import { Receipt } from './Receipt'
import { Skewer } from './Skewer'
import { StoreMode } from './StoreMode'
import { useChecks } from './useChecks'
import './shopping.css'

const FILTERS: { id: Filter; label: string }[] = [{ id: 'all', label: 'הכול' }, { id: 'left', label: 'לא נקנה' }, { id: 'mine', label: 'שלי' }, { id: 'optional', label: 'אופציונלי' }]
const NOTHING: Record<Filter, { title: string; body: string }> = {
  all: { title: 'הרשימה ריקה', body: 'זית אחד לא מאכיל חבורה. כותבים למעלה מה חסר.' },
  left: { title: 'הכול בעגלה', body: 'לא נשאר מה לקנות. אפשר להדליק.' },
  mine: { title: 'עוד לא על שמך', body: 'לוחצים "אני על זה" ליד משהו, וכל השאר יודעים לא לקנות אותו.' },
  optional: { title: 'אין מותרות', body: 'כל מה שברשימה הוא חובה. לא מתווכחים עם גחלים.' },
}

const wide = [window.matchMedia('(min-width: 700px)'), window.matchMedia('(min-width: 1200px)')]
const useColumns = () => useSyncExternalStore(
  (l) => { wide.forEach((q) => q.addEventListener('change', l)); return () => wide.forEach((q) => q.removeEventListener('change', l)) },
  () => 1 + wide.filter((q) => q.matches).length)

const goToExpense = () => { window.location.hash = `#/expenses?new=${encodeURIComponent('קניות')}` }

export function ShoppingPage() {
  const me = useMe(), online = useOnline()
  const { items, status, refetch, queue, stuck } = useShoppingItems()
  const [filter, setFilter] = useState<Filter>('all')
  const [open, setOpen] = useState<string | null>(null)
  const [inStore, setInStore] = useState(false)
  const checks = useChecks(items), cols = useColumns()
  useEffect(startCheckQueue, [])

  const groups = useMemo(() => group(items, filter, me, checks.held), [items, filter, me, checks.held])
  const visible = useMemo(() => columns(groups, cols).map((c) => c.filter((g) => g.shown.length)), [groups, cols])
  const bought = items.filter((i) => i.checked).length
  const waiting = stuck || !online ? Object.keys(queue).length : 0
  const openItem = useCallback((id: string) => setOpen(id), [])

  const jump = (category: string) => {
    setFilter('all')
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[data-category="${CSS.escape(category)}"]`)
      el?.scrollIntoView({ behavior: prefersCalm() ? 'auto' : 'smooth', block: 'start' })
      el?.focus({ preventScroll: true })
    })
  }
  const leaveStore = (count: number) => {
    setInStore(false)
    if (count) toast(count === 1 ? 'דבר אחד בעגלה. מי ששילם, שירשום.' : `${count} דברים בעגלה. מי ששילם, שירשום.`, { action: { label: 'הוספת הוצאה', run: goToExpense } })
  }

  return (
    <Gate of={[status]} retry={refetch}>
      <div className="shopping">
        <header className="shopping-head">
          <h1>קניות</h1>
          <p className="shopping-count" role="progressbar" aria-label="כמה כבר נקנה" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={bought} aria-valuetext={`${bought} מתוך ${items.length}`}>
            <b>{bought}</b> מתוך {items.length}
          </p>
        </header>
        <AddLine items={items} />
        {groups.length > 0 && <Skewer groups={groups} onPick={jump} />}
        <div className="shopping-tools">
          <div role="group" aria-label="מה להציג" className="shopping-filters">
            {FILTERS.map((f) => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}
          </div>
          {bought < items.length && <Button onClick={() => setInStore(true)}><Icon name="cart" />מצב קניות</Button>}
          {items.some((i) => i.checked && i.bought_by === me) && <Button tone="gold" onClick={goToExpense}><Icon name="plus" />הוספת הוצאה</Button>}
        </div>
        {waiting > 0 && <p role="status" className="shopping-waiting">{waiting === 1 ? 'סימון אחד מחכה' : `${waiting} סימונים מחכים`} לקליטה. הם יישלחו לבד, אפשר להמשיך לסמן.</p>}
        {visible.some((c) => c.length)
          ? <div className="shopping-columns">{visible.map((col, i) => <div key={i}>{col.map((g) => <Receipt key={g.category} group={g} items={items} queue={queue} stuck={stuck || !online} onToggle={checks.toggle} onOpen={openItem} />)}</div>)}</div>
          : <Scene art={filter === 'left' && items.length ? <FullCart /> : <EmptyCart />} {...NOTHING[items.length ? filter : 'all']} />}
      </div>
      <ItemSheet item={items.find((i) => i.id === open)} items={items} onClose={() => setOpen(null)} />
      {inStore && <StoreMode items={items} checks={checks} waiting={waiting} onExit={leaveStore} onExpense={() => { setInStore(false); goToExpense() }} />}
    </Gate>
  )
}
