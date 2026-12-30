import { Flip } from 'gsap/Flip'
import { useRef, useState } from 'react'
import { useMoney } from '@/data/ledger'
import { useMembers } from '@/data/members'
import { useMe } from '@/data/session'
import { Button, Avatar, MemberName, Money, Stamp } from '@/ui/bits'
import { gsap, prefersCalm, useGSAP } from '@/ui/motion'
import { Chip } from './art'
import { CHIP, MiniCard } from './bits'
import { pileSize } from './model'

gsap.registerPlugin(Flip)

/** A repayment being shown on the table. "held" keeps the row while saving, "fly" tosses the chip. */
export type Toss = { other: string; iOwe: boolean; phase: 'held' | 'fly' }
type RowProps = { other: string; toss: Toss | null; onOpen: () => void; onSettle: (iOwe: boolean) => void; onLanded: () => void }

function DebtRow({ other, toss, onOpen, onSettle, onLanded }: RowProps) {
  const me = useMe(), { owes } = useMoney()
  const row = useRef<HTMLLIElement>(null)
  const [landed, setLanded] = useState(false)
  const debt = owes(me, other)
  const iOwe = debt ? debt > 0 : (toss?.iOwe ?? true)
  const flying = toss?.phase === 'fly'

  useGSAP(() => {
    const el = row.current
    if (!flying || !el || !toss) return
    setLanded(false)
    const mine = el.querySelector('[data-side=me]')!, theirs = el.querySelector('[data-side=them]')!
    const [from, to] = toss.iOwe ? [mine, theirs] : [theirs, mine]
    const chips = el.querySelectorAll('[data-chip]')
    const box = el.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect()
    const mid = (r: DOMRect) => ({ x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top })
    const start = mid(a), end = mid(b)
    const tl = gsap.timeline({ onComplete: onLanded })
    if (prefersCalm()) {
      tl.set(chips, { x: end.x, y: end.y, xPercent: -50, yPercent: -50 }).fromTo(chips, { opacity: 0 }, { opacity: 1, duration: 0.3 }).call(() => setLanded(true)).to(chips, { opacity: 0, duration: 0.3 }, '+=1')
      return
    }
    // Wait for the sheet to get out of the way.
    tl.set(chips, { x: start.x, y: start.y, xPercent: -50, yPercent: -50, opacity: 0, scale: 0.9 })
      .to(from, { rotation: '+=7', y: 5, duration: 0.16, ease: 'power2.out' }, 0.3)
      .to(from, { rotation: '-=7', y: 0, duration: 0.45, ease: 'back.out(2.5)' }, 0.46)
    chips.forEach((chip, i) => {
      const t = 0.42 + i * 0.13, spread = (i - (chips.length - 1) / 2) * 9
      tl.set(chip, { opacity: 1 }, t)
        .to(chip, { x: end.x + spread, duration: 0.74, ease: 'power1.inOut' }, t)
        .to(chip, { y: Math.min(start.y, end.y) - 92 - i * 10, scale: 1.5, duration: 0.37, ease: 'power2.out' }, t)
        .to(chip, { y: end.y + 10 - i * 5, scale: 1, duration: 0.37, ease: 'power2.in' }, t + 0.37)
        .to(chip, { rotation: (end.x > start.x ? 1 : -1) * (620 + i * 40), duration: 0.74, ease: 'none' }, t)
        .to(to, { y: 6, scale: 0.94, duration: 0.07, ease: 'power2.out' }, t + 0.74)
        .to(to, { y: 0, scale: 1, duration: 0.3, ease: 'back.out(3)' }, t + 0.81)
    })
    tl.call(() => setLanded(true), undefined, '>-0.3').to(chips, { opacity: 0, duration: 0.25 }, '+=1.1')
  }, { scope: row, dependencies: [flying] })

  return (
    <li ref={row} className="expenses-row" data-flip-id={other} data-debtor={debt === 0 ? undefined : iOwe ? 'me' : 'them'}>
      <span data-side="me" className="expenses-side"><MiniCard id={me} />{iOwe && debt !== 0 && <Pile agorot={debt} tone="owe" />}</span>
      <div className="expenses-between">
        {debt === 0 ? <p className="text-lg font-semibold">{landed ? <Stamp className="expenses-even-stamp">מאופסים!</Stamp> : <>סוגרים עם <MemberName id={other} /></>}</p> : <>
          <button type="button" className="expenses-open" onClick={onOpen}>
            <span className="expenses-sentence">
              {iOwe ? <>אתה חייב ל־<MemberName id={other} /> </> : <><MemberName id={other} /> חייב לך </>}
              <Money agorot={Math.abs(debt)} className="expenses-debt" />
            </span>
          </button>
          <div className="expenses-actions"><span aria-hidden="true" className="expenses-why">על מה?</span>
            <Button tone={iOwe ? 'ember' : 'gold'} className="expenses-settle" aria-label={iOwe ? 'שילמתי, לרשום החזר' : 'קיבלתי, לרשום החזר'} onClick={() => onSettle(iOwe)}>{iOwe ? 'שילמתי' : 'קיבלתי'}</Button></div>
        </>}
      </div>
      <span data-side="them" className="expenses-side"><MiniCard id={other} />{!iOwe && debt !== 0 && <Pile agorot={-debt} tone="owed" />}</span>
      {flying && Array.from({ length: 3 }, (_, i) => <Chip key={i} data-chip="" fill={toss.iOwe ? CHIP.owe : CHIP.owed} className="expenses-flying" />)}
    </li>
  )
}

/** Chips waiting in front of whoever still has to pay. */
const Pile = ({ agorot, tone }: { agorot: number; tone: keyof typeof CHIP }) => (
  <span className="expenses-pile">{Array.from({ length: pileSize(agorot) }, (_, i) => <Chip key={i} fill={CHIP[tone]} style={{ '--i': i } as React.CSSProperties} />)}</span>
)

/** The picnic table: my card on one side, everyone I have an open debt with on the other, one plank each. */
export function Table({ toss, onOpen, onSettle, onLanded }: { toss: Toss | null; onOpen: (id: string) => void; onSettle: (id: string, iOwe: boolean) => void; onLanded: () => void }) {
  const me = useMe(), others = useMembers().filter((m) => m.id !== me), { owes } = useMoney()
  const ref = useRef<HTMLDivElement>(null)
  const before = useRef<Flip.FlipState | null>(null)
  const open = others.filter((m) => owes(me, m.id) !== 0 || toss?.other === m.id)
  const even = others.filter((m) => !open.includes(m))

  useGSAP(() => {
    if (prefersCalm()) return
    gsap.from('.expenses-side[data-side=me] .expenses-mini', { x: 40, rotation: 14, opacity: 0, duration: 0.4, stagger: 0.04, ease: 'power3.out', clearProps: 'all' })
    gsap.from('.expenses-side[data-side=them] .expenses-mini', { x: -40, rotation: -14, opacity: 0, duration: 0.4, stagger: 0.04, ease: 'power3.out', clearProps: 'all' })
  }, { scope: ref })
  // When a settled row leaves, the planks below slide up instead of jumping.
  useGSAP(() => {
    if (before.current && !prefersCalm()) Flip.from(before.current, { targets: '.expenses-row', duration: 0.38, ease: 'power3.out' })
    before.current = null
  }, { scope: ref, dependencies: [open.map((m) => m.id).join()] })

  const landed = () => { before.current = Flip.getState(ref.current!.querySelectorAll('.expenses-row')); onLanded() }
  return (
    <div ref={ref}>
      {open.length > 0
        ? <ul className="expenses-table">{open.map((m) => <DebtRow key={m.id} other={m.id} toss={toss?.other === m.id ? toss : null} onOpen={() => onOpen(m.id)} onSettle={(iOwe) => onSettle(m.id, iOwe)} onLanded={landed} />)}</ul>
        : <p className="expenses-calm">השולחן שלך נקי. אף אחד לא חייב לך, ואתה לא חייב לאף אחד.</p>}
      {even.length > 0 && (
        <details className="expenses-even">
          <summary><span className="flex">{even.slice(0, 5).map((m) => <Avatar key={m.id} id={m.id} size={28} className="-me-2" />)}</span><span className="ms-3">{even.length === 1 ? 'עם קלף אחד אתם מאופסים' : `עם ${even.length} קלפים אתם מאופסים`}</span></summary>
          <ul>{even.map((m) => <li key={m.id}><button type="button" onClick={() => onOpen(m.id)}><MemberName id={m.id} /></button></li>)}</ul>
        </details>
      )}
    </div>
  )
}
