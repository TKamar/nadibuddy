import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMemberMap, useMembers } from '@/data/members'
import { dismissNotice, useCars } from '@/data/rides'
import { useMe } from '@/data/session'
import { useTable } from '@/data/store'
import { Button, MemberName } from '@/ui/bits'
import { Gate } from '@/ui/states'
import { toast } from '@/ui/toast'
import { changeCar, nameOf, openCar } from './actions'
import { CrownDrop } from './CrownDrop'
import { EmptyRoad } from './EmptyRoad'
import { RideRow } from './RideRow'
import { draftOf, emptyDraft, RideSheet, type Editing } from './RideSheet'
import { SeatsSheet } from './SeatsSheet'
import { Waiting } from './Waiting'
import './rides.css'

export function RidesPage() {
  const rides = useTable('rides'), riders = useTable('ride_passengers'), party = useTable('party')
  const again = () => Promise.all([rides.refetch(), riders.refetch(), party.refetch()])
  // Cached rows show at once; only changes after the first fresh answer count as "happening now".
  const [live, setLive] = useState(false)
  useEffect(() => {
    let on = true
    void again().then(() => { if (on) setLive(true) })
    return () => { on = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <Gate of={[rides.status, riders.status, party.status]} retry={again}><Road live={live} /></Gate>
}

/** Watches for the crown changing cars and says where it should fall. */
function useFallingCrown(live: boolean, driver: string | null) {
  const me = useMe(), people = useMemberMap()
  const before = useRef<string | null | undefined>(undefined)
  const [fall, setFall] = useState<{ driver: string; target: Element } | null>(null)
  useLayoutEffect(() => {
    if (!live) return
    const was = before.current
    before.current = driver
    if (was === undefined || was === driver) return
    const target = driver && document.querySelector(`[data-driver="${driver}"] .rides-plate svg`)
    setFall(target ? { driver, target } : null)
    if (driver && driver !== me) toast(`חתן השמחה עלה לרכב של ${nameOf(people, driver)}`)
  }, [live, driver]) // eslint-disable-line react-hooks/exhaustive-deps
  return [fall, () => setFall(null)] as const
}

function Road({ live }: { live: boolean }) {
  const me = useMe(), people = useMemberMap(), total = useMembers().length
  const { cars, waiting, free, mine, riding, crowned } = useCars()
  const notice = useTable('ride_notices').rows.find((n) => n.member_id === me)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [seating, setSeating] = useState<string | null>(null)
  const [fall, landed] = useFallingCrown(live, crowned?.driver_id ?? null)
  const [jolts, setJolts] = useState<Record<string, number>>({})

  const save = async (e: Editing) => {
    setEditing(null)
    const saving = e.car ? changeCar(e.car.id, e.draft) : openCar(me, people, riding, e.draft)
    // A new car joins the end of the road; go and look at it.
    if (!e.car && !riding) requestAnimationFrame(() => showCar(me))
    if ((await saving) === false) setEditing((now) => now ?? e) // nothing typed is lost
  }

  return (
    <div className="rides">
      <header className="rides-head">
        <h1>מי נוסע עם&nbsp;מי</h1>
        {notice && (
          <div role="alert" className="paper grain rides-notice">
            <h2>נשארת בלי הסעה</h2>
            <p>הרכב של <bdi className="font-bold">{notice.driver_name}</bdi> ירד מהכביש. צריך לתפוס מקום ברכב אחר.</p>
            <Button tone="cream" onClick={() => dismissNotice(me)}>הבנתי</Button>
          </div>
        )}
        {mine ? <p className="rides-status">הרכב שלך על הכביש. כדי לנסוע עם מישהו אחר, קודם מבטלים אותו.</p>
          : riding ? <p className="rides-status">יש לך מקום ברכב של <MemberName id={riding.driver_id} className="font-semibold" />.</p>
          : <p className="rides-status">{cars.length ? 'תופסים מקום ברכב, או מתיישבים ליד ההגה.' : 'מישהו צריך להתחיל. למשל, מי שקורא את זה.'}</p>}
        {mine ? cars.length > 1 && <Button tone="gold" onClick={() => showCar(me)}>לרכב שלי</Button>
          : <Button tone={riding ? 'ghost' : 'gold'} onClick={() => setEditing({ car: null, draft: emptyDraft })}>אני נוהג</Button>}
      </header>
      <Waiting people={waiting} free={free} total={total} />
      {cars.length === 0 ? <EmptyRoad /> : (
        <ol className="rides-road">
          {cars.map((car, i) => (
            <RideRow key={car.driver_id} car={car} flip={i % 2 === 1} first={i === 0} last={i === cars.length - 1} live={live} jolt={jolts[car.driver_id] ?? 0}
              crownFalling={fall?.driver === car.driver_id} mine={mine} riding={riding} crowned={crowned} onEdit={() => setEditing({ car, draft: draftOf(car) })} onSeats={() => setSeating(car.id)} />
          ))}
        </ol>
      )}
      <RideSheet editing={editing} driver={editing?.car?.driver_id ?? me} onSave={(e) => void save(e)} onClose={() => setEditing(null)} />
      <SeatsSheet car={cars.find((c) => c.id === seating) ?? null} cars={cars} onClose={() => setSeating(null)} />
      {fall && <CrownDrop key={fall.driver} target={fall.target} onDone={landed} onLand={() => setJolts((j) => ({ ...j, [fall.driver]: (j[fall.driver] ?? 0) + 1 }))} />}
    </div>
  )
}

const showCar = (driver: string) => document.querySelector(`[data-driver="${driver}"]`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' })
