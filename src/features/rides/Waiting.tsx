import { Face } from '@/art/Face'
import { INK, Part } from '@/art/Part'
import type { Member } from '@/data/members'
import { MemberName } from '@/ui/bits'

const seatsLeft = (n: number) => (n === 0 ? 'אין כרגע מקום פנוי בשום רכב' : n === 1 ? 'יש מקום פנוי אחד על הכביש' : `יש ${n} מקומות פנויים על הכביש`)

const Thumb = () => (
  <svg viewBox="0 0 60 64" aria-hidden="true" className="rides-thumb">
    <Part fill="#F6BF95" w={5} dx={-2} dy={2} d="M14 60V34c0-5 4-7 9-8 6-6 7-13 7-20 0-5 10-5 11 3 1 6 0 10-2 15h11c7 0 8 8 3 10 4 3 2 8-2 9 2 4 0 8-4 8 1 5-2 9-8 9H14Z" />
    <path d="M32 34h18M32 43h17M32 51h13" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
  </svg>
)

/** Everyone was picked up: a bare bus stop dressed for a party. */
const EmptyStop = () => (
  <svg viewBox="0 0 320 130" aria-hidden="true" className="w-full max-w-xs">
    <path d="M6 14c60 40 250 40 308 0" stroke="#FFF6E5" strokeWidth="3" fill="none" />
    {['#FF5A1F', '#FFC145', '#7FE7C4', '#E8255B', '#FFC145', '#FF5A1F', '#7FE7C4'].map((c, i) => {
      const x = 24 + i * 40, y = 44 - ((i - 3) ** 2) * 2.4
      return <Part key={i} fill={c} w={4} dx={-2} dy={2} d={`M${x} ${y - 6}h28l-14 28Z`} />
    })}
    <Part fill="#8A4B2A" d="M70 92h180v12H70zM84 104h12v22H84zM224 104h12v22h-12z" />
    <Part fill="#FF9A2B" d="M136 92c-10-2-12-20 0-24l-2-12 11 7h16l11-7-2 13c5 4 5 8 4 12 12-2 22 0 30 11Z" />
    <path d="M144 76h5m9 0h5m-12 7 3 2 3-2" stroke={INK} strokeWidth="3" strokeLinecap="round" />
  </svg>
)

export function Waiting({ people, free, total }: { people: Member[]; free: number; total: number }) {
  const done = total > 0 && people.length === 0
  return (
    <section className="rides-stop" aria-labelledby="rides-stop-title">
      <div className="rides-stop-sign">
        <h2 id="rides-stop-title">{done ? 'התחנה ריקה!' : 'עוד אין לי הסעה'}</h2>
        <p>{done ? 'לכולם יש מקום. אפשר להניע.' : seatsLeft(free)}</p>
        {done && free > 0 && <p>{seatsLeft(free)}, למקרה שמישהו יביא כרית.</p>}
      </div>
      {done ? <EmptyStop /> : (
        <ul className="rides-queue">
          {people.map((m, i) => (
            <li key={m.id}>
              <span className="rides-hiker"><Face plain id={m.id} color={m.color} accessory={m.accessory} width="60" height="60" />{i % 3 === 0 && <Thumb />}</span>
              <MemberName id={m.id} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
