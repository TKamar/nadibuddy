import { useRef, useState } from 'react'
import { INK, Part } from '@/art/Part'
import { useMemberMap } from '@/data/members'
import { PENDING, type Car as CarData } from '@/data/rides'
import { useExtras, useMe } from '@/data/session'
import { Button, MemberName } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { gsap, prefersCalm, useGSAP } from '@/ui/motion'
import { crownMe, hopIn, hopOut, scrapCar, uncrown } from './actions'
import { Car } from './Car'

const GROOM = 'נדב NadiBuddy'

const Cola = () => (
  <span className="rides-cola">
    <svg viewBox="0 0 30 40" aria-hidden="true"><Part fill="#FFF6E5" w={3.5} dx={-1} dy={1} d="M6 6h18l2 5v22l-3 4H7l-3-4V11Z" /><path d="M4 24c8-8 14 4 22-4v8c-8 8-14-4-22 4Z" fill="#E8255B" stroke={INK} strokeWidth="2.5" /><path d="M17 6V0h7" stroke="#7FE7C4" strokeWidth="3.5" fill="none" /></svg>
    הנהג שותה קולה
  </span>
)

/** One car on its stretch of road, with the bend that leads to the next one. */
export function RideRow({ car, flip, last, first, live, jolt, crownFalling, mine, riding, crowned, onEdit, onSeats }: {
  car: CarData; flip: boolean; first: boolean; last: boolean; live: boolean; jolt: number; crownFalling: boolean
  mine: CarData | null; riding: CarData | null; crowned: CarData | null; onEdit: () => void; onSeats: () => void
}) {
  const me = useMe(), extras = useExtras(), people = useMemberMap()
  const lane = useRef<HTMLDivElement>(null)
  const [arrived, setArrived] = useState(0)
  const own = car.driver_id === me, inside = car.passengers.includes(me), full = car.free === 0
  const waitingForServer = car.id === PENDING
  const canJoin = !mine && !inside && !full && !waitingForServer
  const sit = () => hopIn(me, people, riding, car)

  // Drives in along the road, then settles on its springs.
  useGSAP((_, contextSafe) => {
    if (prefersCalm()) return
    const stop = contextSafe!(() => setArrived(1)) as () => void
    gsap.from(lane.current, { x: (flip ? -1 : 1) * window.innerWidth, duration: 0.85, ease: 'power3.out', onComplete: stop })
  }, { scope: lane })

  return (
    <li className="rides-row" data-flip={flip || undefined} data-first={first || undefined} data-last={last || undefined} data-driver={car.driver_id}>
      {!last && <span className="rides-bend rides-bend-down" aria-hidden="true" />}
      {!first && <span className="rides-bend rides-bend-up" aria-hidden="true" />}
      <span className="rides-strip" aria-hidden="true"><i /></span>
      <div ref={lane} className="rides-lane">
        <Car load={{ driver: car.driver_id, seats: car.seats, passengers: car.passengers, groom: car.groom }} flip={flip} live={live} jolt={jolt + arrived} onSit={canJoin ? () => void sit() : undefined} />
      </div>
      <div className="rides-info">
        <div className="rides-plate-line">
          <h2 className="rides-plate" data-crown-falling={crownFalling || undefined}><i aria-hidden="true">הגה</i><MemberName id={car.driver_id} /></h2>
          <Cola />
        </div>
        {(car.departs_at || car.departure || car.note) && (
          <div className="rides-facts">
            {car.departs_at && <p><Icon name="clock" /><span className="sr-only">שעת יציאה: </span><bdi>{car.departs_at}</bdi></p>}
            {car.departure && <p><Icon name="pin" /><span className="sr-only">נקודת יציאה: </span><bdi>{car.departure}</bdi></p>}
            {car.note && <p className="rides-note"><bdi>{car.note}</bdi></p>}
          </div>
        )}
        <p className="rides-inside">
          {car.passengers.length || car.groom ? <>נוסעים: {[...car.passengers.map((id) => <MemberName key={id} id={id} className="font-semibold" />), ...(car.groom ? [<bdi key="groom" className="font-semibold text-gold">{GROOM}</bdi>] : [])].flatMap((n, i) => (i ? [', ', n] : [n]))}</>
            : 'בינתיים רק ההגה והרדיו.'}
        </p>
        <p className="rides-free" data-full={full || undefined}>{full ? 'הרכב מלא' : car.free === 1 ? 'מקום פנוי אחד' : `${car.free} מקומות פנויים`}</p>
        <div className="rides-actions">
          {canJoin && <Button onClick={sit}>{riding ? 'לעבור לרכב הזה' : 'אני מצטרף לרכב'}</Button>}
          {inside && <Button tone="ghost" onClick={() => hopOut(me, car)}>לרדת מהרכב</Button>}
          {own && (car.groom ? <Button tone="ghost" onClick={() => uncrown(car)}>להחזיר את הכתר</Button>
            : <Button tone="gold" busy={waitingForServer} className={full ? 'opacity-75' : ''} aria-describedby={full ? 'rides-no-room' : undefined} onClick={() => crownMe(people, crowned, car)}>אני מסיע את חתן השמחה</Button>)}
          {(own || extras) && <>
            <Button tone="ghost" busy={waitingForServer} onClick={onEdit}><Icon name="pencil" />לערוך</Button>
            <Button tone="ghost" busy={waitingForServer} onClick={() => scrapCar(people, car, own)}><Icon name="trash" />לבטל את הרכב</Button>
            {extras && <Button tone="ghost" busy={waitingForServer} onClick={onSeats}>מי יושב איפה</Button>}
          </>}
        </div>
        {own && full && !car.groom && <p id="rides-no-room" className="rides-hint">הרכב מלא. כדי לפנות מקום למלך, מישהו צריך קודם לעבור רכב.</p>}
      </div>
    </li>
  )
}
