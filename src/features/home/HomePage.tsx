import { useEffect, useState } from 'react'
import { useMembers } from '@/data/members'
import { checkHasPin, useExtras, useHasPin, useMe } from '@/data/session'
import { useTable } from '@/data/store'
import { formatDate } from '@/lib/format'
import { Button } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { PersonCard } from '@/ui/PersonCard'
import { AddCardSheet } from './AddCardSheet'
import { Countdown } from './Countdown'
import { Hero } from './Hero'
import { PartySheet } from './PartySheet'
import { ProfileSheet } from './ProfileSheet'
import { Tiles } from './Tiles'

export function HomePage() {
  const me = useMe(), extras = useExtras(), members = useMembers()
  const party = useTable('party').rows[0]
  const [pickedId, setPicked] = useState<string | null>(null)
  const picked = members.find((m) => m.id === pickedId) ?? null
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const hasPin = useHasPin()
  useEffect(() => { void checkHasPin() }, [])
  return (
    <>
      <Hero />
      {hasPin === false && (
        <section className="paper on-cream mt-6 flex flex-wrap items-center justify-between gap-4 p-4">
          <p className="min-w-0 flex-1 basis-52 leading-tight"><strong className="block font-poster text-3xl leading-none">עוד אין לך קוד אישי</strong>בלי 4 ספרות אי אפשר לחזור לקלף מטלפון אחר.</p>
          <Button onClick={() => setPicked(me)}>לבחור קוד</Button>
        </section>
      )}
      <div className="home-grid">
        <div className="home-when">
          <Countdown startsAt={party?.starts_at ?? null} />
          {(party?.starts_at || party?.location_name) && (
            <div className="mt-6 space-y-1 text-xl font-medium">
              {party.starts_at && <p>{formatDate(party.starts_at)}</p>}
              {party.location_name && <p><bdi>{party.location_name}</bdi></p>}
              {party.location_url && <a href={party.location_url} target="_blank" rel="noreferrer noopener" className="btn btn-gold mt-3"><Icon name="pin" />לנווט לשם</a>}
            </div>
          )}
          {extras && party && <><Button tone="ghost" className="mt-5" onClick={() => setEditing(true)}><Icon name="pencil" />לעדכן מתי ואיפה</Button><PartySheet party={party} open={editing} onClose={() => setEditing(false)} /></>}
        </div>
        <div className="home-tiles"><Tiles /></div>
      <section className="home-deck">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-6xl">החפיסה</h2>
          {extras && <Button tone="gold" onClick={() => setAdding(true)}><Icon name="plus" />להוסיף קלף</Button>}
        </div>
        <ul className="deck">
          {members.map((m, i) => (
            <li key={m.id} style={{ rotate: `${((i * 7) % 5) - 2}deg` }}>
              <button type="button" onClick={() => setPicked(m.id)} aria-label={m.id === me ? `${m.display_name}, הקלף שלך. לעריכה` : m.display_name}><PersonCard member={m} /></button>
              {m.id === me && <span className="mt-2 block text-center text-sm font-semibold text-gold">זה הקלף שלך</span>}
            </li>
          ))}
        </ul>
      </section>
      </div>
      {extras && <AddCardSheet open={adding} onClose={() => setAdding(false)} />}
      <ProfileSheet member={picked} onClose={() => setPicked(null)} />
    </>
  )
}
