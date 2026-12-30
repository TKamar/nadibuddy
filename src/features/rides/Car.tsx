import { useRef, type CSSProperties } from 'react'
import { cardColor, Face } from '@/art/Face'
import { KingHead } from '@/art/King'
import { INK, Part } from '@/art/Part'
import { useMemberMap } from '@/data/members'
import { gsap, prefersCalm, useGSAP } from '@/ui/motion'
import { BELT, FLOOR, GLASS_LIGHT, HEIGHT, isOpenTop, MAX_WIDTH, PITCH, Seat, seatX, shapeFor, Wheel, widthOf } from './shapes'

export type CarLoad = { driver: string; seats: number; passengers: string[]; groom: boolean }

/** Who sits where: 0 is the driver, organisers fill up from the front, the groom is chauffeured in the last seat. */
function seating({ driver, seats, passengers, groom }: CarLoad): (string | null)[] {
  const riders = passengers.slice(0, seats - Number(groom))
  return [driver, ...Array.from({ length: seats }, (_, i) => riders[i] ?? null)]
}

/** The drawing alone. `.rides-body` moves on the suspension; the wheels stay on the road. */
export function CarArt({ flip = false, ...load }: CarLoad & { flip?: boolean }) {
  const people = useMemberMap(), shape = shapeFor(load.driver)
  const color = cardColor(people.get(load.driver)?.color ?? 'gold')
  const cabin = PITCH * (load.seats + 1), width = widthOf(shape, load.seats)
  const mirror = flip ? `translate(${width} 0) scale(-1 1)` : undefined
  const at = (i: number) => (flip ? width - seatX(shape, i) : seatX(shape, i))
  const seats = seating(load), last = load.seats
  const wheels = [shape.nose < 40 ? 62 : 52, width - 50]
  return (
    <svg viewBox={`0 -4 ${width} ${HEIGHT + 4}`} aria-hidden="true" className="rides-car-art">
      <defs><linearGradient id="rides-beam"><stop stopColor="#FFC145" stopOpacity="0" /><stop offset="1" stopColor="#FFC145" stopOpacity=".42" /></linearGradient></defs>
      <g className="rides-body">
        <g transform={mirror}>
          <path d="M10 124-130 100v84L10 142Z" fill="url(#rides-beam)" />
          {shape.back(cabin)}
          <Part fill={color} w={6} d={shape.shell(cabin)} />
          <path d={shape.glass(cabin)} fill={GLASS_LIGHT} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        </g>
        {seats.map((_, i) => <Seat key={i} x={at(i)} />)}
        {seats.map((id, i) => {
          const m = id ? people.get(id) : null
          return id && <g key={id} data-who={id}><Face plain id={id} color={m?.color ?? 'gold'} accessory={m?.accessory ?? 'none'} x={at(i) - 34} y="50" width="68" height="68" /></g>
        })}
        <g transform={mirror}>
          {seats.slice(1).map((_, i) => <path key={i} d={`M${shape.nose + 3 + PITCH * (i + 1)} 48v68`} stroke={INK} strokeWidth="5" />)}
          <path d={`M${shape.nose + 7} 116l9-19`} stroke={INK} strokeWidth="6" strokeLinecap="round" />
          {isOpenTop(shape) && shape.front(cabin, color)}
        </g>
        {load.groom && (
          <g data-who="groom">
            {/* the crown did not fit, so it made its own sunroof */}
            <path d={`M${at(last) - 32} 48l-5-10 9-3-2-9 11 3 6-7 8 6 9-6 7 7 10-3-1 9 8 4-6 9Z`} fill={INK} />
            <KingHead x={at(last) - 36} y="12" width="72" height="108" aria-hidden="true" role="presentation" />
          </g>
        )}
        <g transform={mirror}>
          <path d={`M${shape.nose - 6} ${BELT + 2}h${cabin + 12}v${FLOOR - BELT - 5}h${-cabin - 12}Z`} fill={color} />
          <path d={`M${shape.nose - 5} ${BELT + 2}h${cabin + 10}`} stroke={INK} strokeWidth="5" strokeLinecap="round" />
          {!isOpenTop(shape) && shape.front(cabin, color)}
          {seats.slice(1).map((_, i) => <path key={i} d={`M${shape.nose + 3 + PITCH * (i + 1)} 118v36m9-27h12`} stroke={INK} strokeWidth="3.5" strokeLinecap="round" />)}
          {wheels.map((x) => <path key={x} d={`M${x - 32} 160a32 32 0 0 1 64 0Z`} fill={INK} />)}
        </g>
      </g>
      {wheels.map((x) => <Wheel key={x} x={flip ? width - x : x} />)}
    </svg>
  )
}

/**
 * A car on the road. While `live`, a new face drops into its seat and the whole body bounces.
 * `onSit` turns every empty seat into a target; the page also offers a labelled button for keyboards.
 */
export function Car({ load, flip, live, jolt, onSit }: { load: CarLoad; flip: boolean; live: boolean; jolt: number; onSit?: (() => void) | undefined }) {
  const root = useRef<HTMLDivElement>(null)
  const before = useRef<string[] | null>(null)
  const shape = shapeFor(load.driver), width = widthOf(shape, load.seats)
  const inside = [...load.passengers, ...(load.groom ? ['groom'] : [])], key = inside.join()

  useGSAP(() => {
    const known = before.current
    before.current = inside
    if (!live || !known || prefersCalm()) return
    const body = root.current!.querySelector('.rides-body')
    const fresh = inside.filter((id) => !known.includes(id))
    if (!fresh.length && inside.length >= known.length) return
    const land = fresh.length ? 0.3 : 0
    for (const id of fresh) gsap.fromTo(root.current!.querySelector(`[data-who="${id}"]`), { y: -150, rotation: -16, transformOrigin: '50% 50%' }, { y: 0, rotation: 0, duration: land, ease: 'power2.in' })
    bounce(body, land, fresh.length ? 11 : -6)
  }, { dependencies: [key], scope: root })
  useGSAP(() => { if (jolt && !prefersCalm()) bounce(root.current!.querySelector('.rides-body'), 0, 9) }, { dependencies: [jolt], scope: root })

  // Seats fill from the front, so the first empty one is where you will sit.
  const next = load.passengers.length + 1, end = load.seats - Number(load.groom)
  return (
    <div ref={root} className="rides-car" style={{ '--share': width / MAX_WIDTH } as CSSProperties}>
      <CarArt {...load} flip={flip} />
      {onSit && Array.from({ length: Math.max(0, end - next + 1) }, (_, i) => {
        const x = seatX(shape, next + i)
        return (
          <button key={i} type="button" tabIndex={-1} aria-hidden="true" className="rides-seat" data-next={i === 0 || undefined} onClick={onSit}
            style={{ left: `${((flip ? width - x : x) / width) * 100}%`, width: `${(PITCH / width) * 100}%` }}><span>+</span></button>
        )
      })}
    </div>
  )
}

/** Down on the springs, then a few loose swings back up. */
function bounce(body: Element | null, at: number, depth: number) {
  gsap.timeline({ delay: at })
    .to(body, { y: depth, rotation: depth / 9, transformOrigin: '50% 100%', duration: 0.09, ease: 'power2.out', overwrite: true })
    .to(body, { y: 0, rotation: 0, duration: 1.1, ease: 'elastic.out(1.2, 0.28)' })
}
