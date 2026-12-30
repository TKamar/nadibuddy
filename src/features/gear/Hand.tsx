import { useEffect, useRef } from 'react'
import { Face } from '@/art/Face'
import type { Gear } from '@/data/gear'
import type { Member } from '@/data/members'
import { MemberName } from '@/ui/bits'
import { prefersCalm } from '@/ui/motion'
import { EmptyMitts, Mitt } from './art'
import { countLabel, emptyLine } from './catalog'
import { FanCard, GearCard, type Actions } from './GearCard'

/** Even fan: few cards stay loose, many cards squeeze into the same arc. */
export function fanAngle(i: number, n: number, reach: number) {
  if (n === 1) return 4
  return ((n - 1) / 2 - i) * Math.min(13, (reach * 2) / (n - 1))
}
const packedLabel = (items: Gear[]) => {
  const packed = items.filter((g) => g.packed).length
  return packed === 0 ? countLabel(items.length) : packed === items.length ? (packed === 1 ? 'ארוז ומוכן' : `כל ה-${packed} ארוזים`) : `${packed} מתוך ${items.length} ארוזים`
}

type Props = { member: Member; items: Gear[]; mine?: boolean; open: boolean; locked?: boolean; onToggle: () => void; actions: Actions }

/** One person holding their gear. A tap spreads the fan into readable cards; `locked` keeps it spread during a search. */
export function Hand({ member, items, mine = false, open, locked, onToggle, actions }: Props) {
  const box = useRef<HTMLElement>(null), mounted = useRef(false)
  useEffect(() => {
    if (mounted.current && open && !locked) box.current?.scrollIntoView({ block: 'nearest', behavior: prefersCalm() ? 'auto' : 'smooth' })
    mounted.current = true
  }, [open, locked])

  const empty = items.length === 0, spread = open && !empty
  const face = <Face id={member.id} color={member.color} accessory={member.accessory} plain className="gear-face" />
  const label = <span className="gear-who">{mine ? <>היד שלך</> : <MemberName id={member.id} />}</span>
  const Tag = mine ? 'div' : 'li'
  return (
    <Tag ref={box as React.Ref<never>} data-open={spread ? '' : undefined} className={`gear-hand ${mine ? 'gear-mine' : 'gear-other'}`}>
      {empty ? (
        <div className="gear-hold">
          <span className="gear-pose gear-pose-empty">{face}<EmptyMitts tone={member.color} className="gear-shrug" /></span>
          <span className="gear-caption">{label}<span className="gear-line">{mine ? 'ריקה בינתיים. גם קרחון אחד זו התחלה.' : emptyLine(member.id)}</span></span>
        </div>
      ) : (
        <button type="button" className="gear-hold" aria-expanded={spread} onClick={locked ? undefined : onToggle} aria-disabled={locked || undefined}>
          <span className="gear-pose">
            {face}
            {!spread && <span className="gear-fan" aria-hidden="true">
              {items.map((item, i) => (
                <span key={item.id} className="gear-slot" style={{ transform: `rotate(${fanAngle(i, items.length, mine ? 33 : 30).toFixed(2)}deg)` }}><FanCard item={item} /></span>
              ))}
            </span>}
            {!spread && <Mitt tone={member.color} className="gear-mitt" />}
          </span>
          <span className="gear-caption">{label}<span className="gear-line">{packedLabel(items)}</span>{(mine || spread) && !locked && <span className="gear-hint">{spread ? 'לאסוף את הקלפים' : 'לפרוש את הקלפים'}</span>}</span>
        </button>
      )}
      {spread && <ul className="gear-spread" aria-label="הקלפים ביד">{items.map((item, i) => <li key={item.id} style={{ transform: `rotate(${[-1.4, 0.9, -0.5, 1.5][i % 4]}deg)` }}><GearCard item={item} actions={actions} /></li>)}</ul>}
    </Tag>
  )
}
