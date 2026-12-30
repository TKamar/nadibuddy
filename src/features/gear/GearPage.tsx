import { useMemo, useRef, useState } from 'react'
import { addGear, removeGear, takeGear, updateGear, type Gear, type GearFields } from '@/data/gear'
import { useMembers } from '@/data/members'
import { useExtras, useMe } from '@/data/session'
import { useTable } from '@/data/store'
import type { AppError } from '@/data/errors'
import { Scene } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { Gate } from '@/ui/states'
import { toast } from '@/ui/toast'
import { BareTable } from './art'
import { Composer } from './Composer'
import { EditSheet } from './EditSheet'
import './gear.css'
import type { Actions } from './GearCard'
import { matches } from './guess'
import { Hand } from './Hand'
import { Stacks } from './Stacks'
import { Table } from './Table'
import { useCardFlip } from './useCardFlip'

const moved = (e: AppError | null) => { if (e?.code === 'gear_moved') toast('הקלף הזה זז בינתיים. עכשיו השולחן מעודכן.', { tone: 'bad' }) }

export function GearPage() {
  const me = useMe(), extras = useExtras(), members = useMembers()
  const { rows, status, refetch } = useTable('gear_items')
  const [view, setView] = useState<'people' | 'category'>('people')
  const [query, setQuery] = useState('')
  const [spread, setSpread] = useState<ReadonlySet<string>>(new Set())
  const [editing, setEditing] = useState<Gear | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const capture = useCardFlip(root)

  const items = useMemo(() => [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)), [rows])
  const names = useMemo(() => items.map((g) => g.name), [items])
  const shown = useMemo(() => {
    const byId = new Map(members.map((m) => [m.id, m.display_name]))
    return items.filter((g) => matches(query, [g.name, g.note, byId.get(g.owner_id ?? '') ?? '']))
  }, [items, members, query])
  const searching = query.trim() !== ''
  const needed = shown.filter((g) => !g.owner_id)
  const heldBy = (id: string) => shown.filter((g) => g.owner_id === id)
  const idsIn = (owner: string | null) => items.filter((g) => g.owner_id === owner).map((g) => g.id)
  const taken = items.filter((g) => g.owner_id), packed = taken.filter((g) => g.packed)

  const take = async (item: Gear) => {
    capture([...idsIn(me), item.id], { lead: item.id })
    const request = takeGear(item.id, me)
    // the pressed button is gone, so keep keyboard focus near the card
    requestAnimationFrame(() => { if (document.activeElement === document.body) root.current?.querySelector<HTMLElement>('.gear-mine button')?.focus({ preventScroll: true }) })
    const error = await request
    if (error?.code === 'already_claimed') toast('שנייה לפניך מישהו כבר הרים את הקלף. הכוונה נרשמה!', { tone: 'bad' })
    if (!error) toast('הקלף ביד שלך!', { undo: () => void updateGear({ ...item, owner_id: me }, { owner_id: null }).then(moved) })
  }
  const add = async (fields: GearFields, from: Element | null) => {
    const id = crypto.randomUUID()
    capture([...idsIn(fields.owner_id), id], { lead: id, from: from && { el: from, id } })
    const error = await addGear({ id, ...fields }, me)
    if (!error) toast(fields.owner_id ? 'נכנס ליד שלך.' : 'על השולחן. נראה מי מרים.', { action: { label: 'להוסיף הערה', run: () => setEditing({ id, ...fields, packed: false, added_by: me, created_at: '' }) } })
    return !error
  }
  const save = async (item: Gear, change: GearFields) => {
    const error = await updateGear(item, { ...change, ...(change.owner_id !== item.owner_id && { packed: false }) })
    moved(error)
    return !error
  }
  const remove = (item: Gear) => {
    capture(idsIn(item.owner_id))
    const gone = removeGear(item)
    void gone.then(moved)
    toast('הקלף יצא מהמשחק.', { undo: () => void gone.then((error) => {
      if (error) return
      const { id, owner_id, name, quantity, note, category, icon, packed: was } = item
      return addGear({ id, owner_id, name, quantity, note, category, icon, packed: was }, me)
    }) })
  }
  const toggle = (id: string) => {
    capture(idsIn(id))
    setSpread((s) => { const next = new Set(s); if (!next.delete(id)) next.add(id); return next })
  }
  const actions: Actions = {
    me, canEdit: (g) => extras || !g.owner_id || g.owner_id === me, onTake: take, onEdit: setEditing,
    onPack: (g) => updateGear(g, { packed: !g.packed }).then(moved),
  }
  const hand = (m: (typeof members)[number]) => {
    const held = heldBy(m.id)
    if (searching && !held.length) return null
    return <Hand key={m.id} member={m} items={held} mine={m.id === me} open={searching || spread.has(m.id)} locked={searching} onToggle={() => toggle(m.id)} actions={actions} />
  }
  const myself = members.find((m) => m.id === me), others = members.filter((m) => m.id !== me).map(hand).filter(Boolean)

  return (
    <Gate of={[status]} retry={refetch}>
      <div ref={root} className="gear">
        <div className="gear-top">
          <header>
            <h1>מה יש<br />לך ביד?</h1>
            {taken.length > 0 && <p className="gear-packed" role="status"><b>{packed.length}</b> מתוך {taken.length} כבר ארוזים{packed.length === taken.length && '. מי אתם ומה עשיתם לחברים שלנו?'}</p>}
          </header>
          <Composer names={names} me={me} onAdd={add} />
          <div className="gear-tools">
            <div role="group" aria-label="איך לסדר" className="gear-switch">
              <button type="button" aria-pressed={view === 'people'} onClick={() => setView('people')}>לפי אנשים</button>
              <button type="button" aria-pressed={view === 'category'} onClick={() => setView('category')}>לפי קטגוריות</button>
            </div>
            <label className="gear-search"><span className="sr-only">חיפוש בציוד</span><Icon name="search" /><input type="search" className="field" placeholder="חיפוש" value={query} enterKeyHint="search" onChange={(e) => setQuery(e.target.value)} /></label>
          </div>
        </div>
        {searching && shown.length === 0 ? (
          <div className="gear-nothing" role="status"><Scene art={<BareTable />} title="אין דבר כזה בחפיסה" body="חיפשנו גם מתחת לאוהל. אולי זה בדיוק מה שחסר?" /></div>
        ) : (
          <>
            {(!searching || needed.length > 0) && <Table items={needed} actions={actions} />}
            {view === 'people' ? (
              <>
                {myself && hand(myself)}
                {others.length > 0 && <section className="gear-crowd" aria-labelledby="gear-others"><h2 id="gear-others">ומה אצל השאר?</h2><ul>{others}</ul></section>}
              </>
            ) : shown.length > 0 ? <Stacks items={shown} actions={actions} /> : <p className="gear-nothing text-lg">אין עוד מה למיין. הקלף הראשון עליך.</p>}
          </>
        )}
      </div>
      <EditSheet item={editing} me={me} onClose={() => setEditing(null)} onSave={save} onDelete={remove} />
    </Gate>
  )
}
