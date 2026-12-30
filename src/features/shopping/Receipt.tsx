import { useState } from 'react'
import { Stamp } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import type { Queue } from './queue'
import { AddLine } from './AddLine'
import { FlipList } from './FlipList'
import { ItemRow, useDryStamp } from './ItemRow'
import { colorsOf, type Group, type Item } from './list'

/** One category as a till receipt. */
export function Receipt({ group, items, queue, stuck, onToggle, onOpen }: {
  group: Group; items: Item[]; queue: Queue; stuck: boolean; onToggle: (item: Item, at: Element) => void; onOpen: (id: string) => void
}) {
  const { category, all, shown, done } = group
  const [adding, setAdding] = useState(false)
  const complete = done === all.length, dry = useDryStamp(complete)
  return (
    <section aria-label={category} data-category={category} tabIndex={-1} className="shopping-receipt on-cream grain" style={{ '--stripe': colorsOf(category)[0] } as React.CSSProperties}>
      <header>
        <h2><bdi>{category}</bdi></h2>
        <p className="money">{complete ? <Stamp className={`shopping-paid ${dry ? 'shopping-dry' : ''}`}>הכול נקנה</Stamp> : <><bdi>{done}</bdi> מתוך <bdi>{all.length}</bdi> נקנו</>}</p>
      </header>
      <FlipList order={shown.map((i) => i.id).join()} label={category}>
        {shown.map((item) => <ItemRow key={item.id} item={item} waiting={stuck && !!queue[item.id]} onToggle={onToggle} onOpen={onOpen} />)}
      </FlipList>
      {adding ? <AddLine items={items} fixed={category} onDone={() => setAdding(false)} />
        : <button type="button" className="shopping-more" onClick={() => setAdding(true)}><Icon name="plus" width={18} height={18} />עוד שורה כאן</button>}
    </section>
  )
}
