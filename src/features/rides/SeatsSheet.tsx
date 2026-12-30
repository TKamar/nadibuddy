import { useMembers, useMemberMap } from '@/data/members'
import { crownRide, releaseGroom, seatMember, type Car } from '@/data/rides'
import { KingHead } from '@/art/King'
import { Avatar, Button, MemberName } from '@/ui/bits'
import { Sheet } from '@/ui/Sheet'
import { nameOf } from './actions'

/** Who sits in this car, with a button to move each person in or out. */
export function SeatsSheet({ car, cars, onClose }: { car: Car | null; cars: Car[]; onClose: () => void }) {
  const members = useMembers(), people = useMemberMap()
  const crowned = cars.find((c) => c.groom)
  const inCar = (c: Car | undefined) => (c ? (c.id === car?.id ? 'ברכב הזה' : `ברכב של ${nameOf(people, c.driver_id)}`) : 'עוד בלי הסעה')
  return (
    <Sheet open={!!car} onClose={onClose} title="מי יושב איפה">
      {car && <>
        <p className="mb-3 text-lg">הרכב של <MemberName id={car.driver_id} className="font-semibold" />. {car.free === 0 ? 'אין מקום פנוי.' : car.free === 1 ? 'יש מקום פנוי אחד.' : `יש ${car.free} מקומות פנויים.`}</p>
        <ul className="divide-y divide-ink/15">
          <li className="flex items-center gap-3 py-2.5">
            <span className="grid size-11 shrink-0 place-items-center"><KingHead width="44" height="44" /></span>
            <span className="min-w-0 flex-1 leading-tight"><bdi className="block font-semibold">נדב NadiBuddy</bdi><span className="text-sm">{inCar(crowned)}</span></span>
            {car.groom ? <Button tone="cream" onClick={() => releaseGroom(car.id)}>להוציא</Button> : <Button tone="gold" disabled={!car.free} onClick={() => crownRide(car.id)}>להושיב</Button>}
          </li>
          {members.filter((m) => !cars.some((c) => c.driver_id === m.id)).map((m) => {
            const at = cars.find((c) => c.passengers.includes(m.id)), here = at?.id === car.id
            return (
              <li key={m.id} className="flex items-center gap-3 py-2.5"><Avatar id={m.id} />
                <span className="min-w-0 flex-1 leading-tight"><MemberName id={m.id} className="block font-semibold" /><span className="text-sm">{inCar(at)}</span></span>
                {here ? <Button tone="cream" onClick={() => seatMember(m.id, null)}>להוציא</Button> : <Button tone="gold" disabled={!car.free} onClick={() => seatMember(m.id, car.id)}>להושיב</Button>}
              </li>
            )
          })}
        </ul>
      </>}
    </Sheet>
  )
}
