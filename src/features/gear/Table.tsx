import type { Gear } from '@/data/gear'
import { BareTable } from './art'
import { countLabel } from './catalog'
import { GearCard, type Actions } from './GearCard'

/** The felt table in the middle: things nobody has picked up yet, face up. */
export function Table({ items, actions }: { items: Gear[]; actions: Actions }) {
  return (
    <section className="gear-felt" aria-labelledby="gear-needed">
      <div className="gear-felt-head">
        <h2 id="gear-needed">מי מביא?</h2>
        {items.length > 0 && <p>{items.length === 1 ? 'דבר אחד מחכה' : `${countLabel(items.length)} מחכים`} ליד טובה</p>}
      </div>
      {items.length > 0 ? (
        <ul className="gear-needed">{items.map((item, i) => <li key={item.id} style={{ transform: `rotate(${[-2.2, 1.6, -0.8, 2.4, -1.5][i % 5]}deg)` }}><GearCard item={item} actions={actions} /></li>)}</ul>
      ) : (
        <div className="gear-bare"><BareTable /><p>השולחן ריק. או שהכול מכוסה, או שאף אחד לא העז לשאול.</p></div>
      )}
    </section>
  )
}
