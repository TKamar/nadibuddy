import { useState } from 'react'
import type { Car, RideDraft } from '@/data/rides'
import { Field } from '@/ui/bits'
import { Sheet } from '@/ui/Sheet'
import { CarArt } from './Car'
import { MAX_WIDTH, shapeFor, widthOf } from './shapes'

export type Editing = { car: Car | null; draft: RideDraft }
export const emptyDraft: RideDraft = { departure: '', departsAt: '', note: '', seats: 4 }
export const draftOf = (c: Car): RideDraft => ({ departure: c.departure, departsAt: c.departs_at, note: c.note, seats: c.seats })

export function RideSheet({ editing, driver, onSave, onClose }: { editing: Editing | null; driver: string; onSave: (e: Editing) => void; onClose: () => void }) {
  return (
    <Sheet open={!!editing} onClose={onClose} title={editing?.car ? 'פרטי הנסיעה' : 'מוציאים רכב'}>
      {editing && <Form editing={editing} driver={driver} onSave={onSave} />}
    </Sheet>
  )
}

function Form({ editing, driver, onSave }: { editing: Editing; driver: string; onSave: (e: Editing) => void }) {
  const [draft, setDraft] = useState(editing.draft)
  const { car } = editing, inside = car ? car.passengers.length + Number(car.groom) : 0
  const set = (change: Partial<RideDraft>) => setDraft((d) => ({ ...d, ...change }))
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave({ car, draft }) }}>
      <div className="rides-preview"><div style={{ width: `${(widthOf(shapeFor(driver), draft.seats) / MAX_WIDTH) * 100}%` }}>
        <CarArt driver={driver} seats={draft.seats} passengers={car?.passengers ?? []} groom={car?.groom ?? false} />
      </div></div>
      <fieldset>
        <legend className="mb-1 font-semibold">כמה מקומות יש, חוץ מההגה?</legend>
        <div className="rides-seat-pick">
          {[1, 2, 3, 4].map((n) => (
            <label key={n}><input type="radio" name="seats" value={n} checked={draft.seats === n} disabled={n < inside} onChange={() => set({ seats: n })} /><span>{n}</span></label>
          ))}
        </div>
        {inside > 1 && <p className="mt-2 text-sm">כבר תפסו אצלך {inside} מקומות, אז פחות מזה אי אפשר.</p>}
      </fieldset>
      <Field label="מאיפה יוצאים" value={draft.departure} maxLength={80} placeholder="התחנה ליד הפיצה" onChange={(e) => set({ departure: e.target.value })} />
      <Field label="מתי" value={draft.departsAt} maxLength={40} placeholder="שישי, 15:00 על השעון" onChange={(e) => set({ departsAt: e.target.value })} />
      <Field label="משהו שכדאי לדעת" value={draft.note} maxLength={200} placeholder="הבגאז׳ מלא פחמים" hint="הכול אפשר להשאיר ריק ולמלא אחר כך." onChange={(e) => set({ note: e.target.value })} />
      <button type="submit" className="btn w-full">{car ? 'לשמור' : 'לעלות על הכביש'}</button>
    </form>
  )
}
