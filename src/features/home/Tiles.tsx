import { useShoppingItems } from '@/data/shopping'
import { useMemo } from 'react'
import { hrefFor } from '@/app/router'
import { useMembers } from '@/data/members'
import { useMoney } from '@/data/ledger'
import { useMe } from '@/data/session'
import { useTable } from '@/data/store'
import { Avatar, MemberName, Money } from '@/ui/bits'

/** Four live cards, each a different object: a till receipt, a poker chip, a hand of gear and a ride ticket. */
export function Tiles() {
  const me = useMe(), members = useMembers()
  const shopping = useShoppingItems().items, gear = useTable('gear_items').rows
  const rides = useTable('rides').rows, passengers = useTable('ride_passengers').rows
  const { balances } = useMoney()
  const bought = shopping.filter((i) => i.checked).length
  const balance = balances.get(me) ?? 0
  const riding = new Set([...rides.map((r) => r.driver_id), ...passengers.map((p) => p.member_id)])
  const walking = members.filter((m) => !riding.has(m.id))
  const bringers = useMemo(() => {
    const count = new Map<string, number>()
    gear.forEach((g) => { if (g.owner_id) count.set(g.owner_id, (count.get(g.owner_id) ?? 0) + 1) })
    return [...count].sort((a, b) => b[1] - a[1])
  }, [gear])
  const open = gear.filter((g) => !g.owner_id).length
  return (
    <nav aria-label="מה קורה עכשיו" className="tiles">
      <a href={hrefFor('shopping')} className="paper grain tile tile-receipt">
        <h2>קניות</h2>
        <p className="money my-1 font-poster text-7xl leading-none font-bold"><bdi>{bought}</bdi><span className="text-4xl"> מתוך <bdi>{shopping.length}</bdi></span></p>
        <div className="h-4 overflow-hidden rounded-sm ring-2 ring-ink"><div className="h-full origin-right bg-crimson transition-transform duration-500" style={{ transform: `scaleX(${shopping.length ? bought / shopping.length : 0})` }} /></div>
        <p className="mt-2">{bought === shopping.length && shopping.length ? 'הכול בעגלה. אפשר להדליק.' : `עוד ${shopping.length - bought} דברים לקנות`}</p>
      </a>
      <a href={hrefFor('expenses')} className="tile tile-chip" data-tone={balance > 0 ? 'plus' : balance < 0 ? 'minus' : 'even'}>
        <span className="chip-face"><h2>{balance > 0 ? 'חייבים לך' : balance < 0 ? 'החוב שלך' : 'החשבון שלך'}</h2>
          {balance ? <Money agorot={Math.abs(balance)} className="font-poster text-5xl leading-none font-bold" /> : <span className="font-poster text-5xl leading-none font-bold">מאופס</span>}</span>
      </a>
      <a href={hrefFor('gear')} className="tile tile-gear">
        <h2>מי מביא מה</h2>
        {bringers.length ? <ul className="mt-2 space-y-1.5">{bringers.slice(0, 3).map(([id, n]) => <li key={id} className="flex items-center gap-2"><Avatar id={id} size={34} /><span className="min-w-0 flex-1 truncate"><MemberName id={id} /></span><b className="money">{n}</b></li>)}</ul>
          : <p className="mt-2 leading-snug">עוד אף אחד לא הביא כלום. גם לא כיסא.</p>}
        {open > 0 && <p className="mt-2 font-semibold">{open === 1 ? 'דבר אחד מחכה למתנדב' : `${open} דברים מחכים למתנדבים`}</p>}
      </a>
      <a href={hrefFor('rides')} className="paper grain tile tile-ticket">
        <h2>הסעות</h2>
        {members.length > 0 && walking.length === 0 ? <p className="mt-1 text-lg">לכולם יש מקום ברכב. נס.</p> : <>
          <p className="mt-1"><b className="font-poster text-5xl leading-none">{walking.length}</b> עדיין בלי הסעה</p>
          <div className="mt-2 flex">{walking.slice(0, 6).map((m) => <Avatar key={m.id} id={m.id} size={36} className="-me-2" />)}</div></>}
      </a>
    </nav>
  )
}
