import { useState } from 'react'
import type { Gear } from '@/data/gear'
import { Avatar, Button, MemberName, Stamp } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { asCategory, CATEGORIES, CATEGORY_IDS } from './catalog'
import type { Actions } from './GearCard'
import { GearIcon } from './icons'

function StackCard({ item, open, onToggle, actions }: { item: Gear; open: boolean; onToggle: () => void; actions: Actions }) {
  const packed = item.packed && !!item.owner_id, mine = item.owner_id === actions.me
  return (
    <li className="paper gear-row" data-open={open ? '' : undefined}>
      <div className="gear-row-top">
        <button type="button" className="gear-row-main" aria-expanded={open} onClick={onToggle}>
          <GearIcon id={item.icon} />
          <span className="min-w-0"><b><bdi>{item.name}</bdi></b>{item.quantity && <small><bdi>{item.quantity}</bdi></small>}</span>
          {packed && <Stamp className="gear-row-stamp">ארוז</Stamp>}
        </button>
        {item.owner_id
          ? <span className="gear-row-owner"><Avatar id={item.owner_id} size={34} /><MemberName id={item.owner_id} /></span>
          : <Button className="shrink-0" onClick={() => actions.onTake(item)} aria-label={`אני מביא: ${item.name}`}>אני מביא</Button>}
      </div>
      {open && (
        <div className="gear-row-more">
          <p>{item.note ? <bdi>{item.note}</bdi> : 'בלי הערות. קלף של מעט מילים.'}</p>
          {actions.canEdit(item) && <div className="gear-actions">
            {mine && <button type="button" aria-pressed={packed} className="gear-pack" onClick={() => void actions.onPack(item)}><i aria-hidden="true">{packed && <Icon name="check" width={16} height={16} />}</i>ארוז</button>}
            <button type="button" className="gear-edit tap" aria-label={`עריכה: ${item.name}`} onClick={() => actions.onEdit(item)}><Icon name="pencil" /></button>
          </div>}
        </div>
      )}
    </li>
  )
}

/** By category: solitaire columns, each card covering the foot of the one before. */
export function Stacks({ items, actions }: { items: Gear[]; actions: Actions }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div className="gear-stacks">
      {CATEGORY_IDS.map((id) => ({ id, list: items.filter((g) => asCategory(g.category) === id) })).filter((c) => c.list.length > 0).map(({ id, list }) => (
        <section key={id} style={{ '--tint': CATEGORIES[id].tint } as React.CSSProperties}>
          <h2>{CATEGORIES[id].label}<span className="gear-tally">{list.length}</span></h2>
          <ul>{list.map((item) => <StackCard key={item.id} item={item} open={open === item.id} onToggle={() => setOpen(open === item.id ? null : item.id)} actions={actions} />)}</ul>
        </section>
      ))}
    </div>
  )
}
