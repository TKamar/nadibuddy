import { useState } from 'react'
import { updateParty } from '@/data/members'
import type { Row } from '@/data/store'
import { fromLocalInput, toLocalInput } from '@/lib/format'
import { Button, Field } from '@/ui/bits'
import { Sheet } from '@/ui/Sheet'
import { toast } from '@/ui/toast'

export function PartySheet({ party, open, onClose }: { party: Row<'party'>; open: boolean; onClose: () => void }) {
  return <Sheet open={open} onClose={onClose} title="מתי ואיפה">{open && <Form party={party} onClose={onClose} />}</Sheet>
}
function Form({ party, onClose }: { party: Row<'party'>; onClose: () => void }) {
  const [when, setWhen] = useState(toLocalInput(party.starts_at))
  const [place, setPlace] = useState(party.location_name ?? '')
  const [url, setUrl] = useState(party.location_url ?? '')
  const [error, setError] = useState<string | null>(null)
  const save = async () => {
    const link = url.trim()
    if (link && !/^https:\/\/\S+$/.test(link)) return setError('קישור מתחיל ב־https://. אפשר להעתיק מגוגל מפות או מ־Waze.')
    if (!(await updateParty({ starts_at: fromLocalInput(when), location_name: place.trim() || null, location_url: link || null }))) { toast('עודכן אצל כולם'); onClose() }
  }
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void save() }}>
      <Field label="יום ושעה" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} hint="אפשר להשאיר ריק עד שסוגרים." />
      <Field label="שם המקום" value={place} maxLength={120} onChange={(e) => setPlace(e.target.value)} />
      <Field label="קישור לניווט" type="url" inputMode="url" dir="ltr" value={url} error={error} onChange={(e) => { setUrl(e.target.value); setError(null) }} />
      <Button className="w-full" onClick={save}>לעדכן את כולם</Button>
    </form>
  )
}
