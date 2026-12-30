import type { Gear } from '@/data/gear'
import { Button, Stamp } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { asCategory, CATEGORIES } from './catalog'
import { GearIcon } from './icons'

export type Actions = {
  me: string
  canEdit: (item: Gear) => boolean
  onTake: (item: Gear) => Promise<unknown>
  onPack: (item: Gear) => Promise<unknown>
  onEdit: (item: Gear) => void
}

const Quantity = ({ children }: { children: string }) => <span className="gear-qty"><bdi>{children}</bdi></span>

/** The picture side of a card, for fans. Everything scales with the card's own width. */
export function FanCard({ item }: { item: Gear }) {
  return (
    <span data-flip-id={item.id} className="paper gear-mini" style={{ '--tint': CATEGORIES[asCategory(item.category)].tint } as React.CSSProperties}>
      <GearIcon id={item.icon} className="gear-pip" />
      <span className="gear-art"><GearIcon id={item.icon} /></span>
      {item.packed && <span className="gear-mini-packed" />}
    </span>
  )
}

/** A card lying face up: everything readable, with whatever the viewer can do to it. */
export function GearCard({ item, actions }: { item: Gear; actions: Actions }) {
  const mine = item.owner_id === actions.me, needed = !item.owner_id, packed = item.packed && !needed
  return (
    <article data-flip-id={item.id} className="paper grain gear-card" style={{ '--tint': CATEGORIES[asCategory(item.category)].tint } as React.CSSProperties}>
      <div className="gear-art"><GearIcon id={item.icon} />{packed && <Stamp className="gear-stamp">ארוז</Stamp>}</div>
      <h3><bdi>{item.name}</bdi></h3>
      {item.quantity && <Quantity>{item.quantity}</Quantity>}
      {item.note && <p><bdi>{item.note}</bdi></p>}
      {actions.canEdit(item) && (
        <div className="gear-actions">
          {needed && <Button onClick={() => actions.onTake(item)} aria-label={`אני מביא: ${item.name}`}>אני מביא</Button>}
          {mine && <button type="button" aria-pressed={packed} className="gear-pack" onClick={() => void actions.onPack(item)}><i aria-hidden="true">{packed && <Icon name="check" width={16} height={16} />}</i>ארוז<span className="sr-only">: {item.name}</span></button>}
          <button type="button" className="gear-edit tap" aria-label={`עריכה: ${item.name}`} onClick={() => actions.onEdit(item)}><Icon name="pencil" /></button>
        </div>
      )}
    </article>
  )
}
