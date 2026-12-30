import { useState } from 'react'
import type { Gear, GearFields } from '@/data/gear'
import { Button, Field, MemberName } from '@/ui/bits'
import { Icon } from '@/ui/icons'
import { Sheet } from '@/ui/Sheet'
import { asCategory, asIcon, CATEGORIES, CATEGORY_IDS, ICON_IDS, ICON_LABELS } from './catalog'
import { reguess } from './guess'
import { GearIcon } from './icons'

type Props = { item: Gear | null; me: string; onClose: () => void; onSave: (item: Gear, change: GearFields) => Promise<boolean>; onDelete: (item: Gear) => void }

function EditForm({ item, me, onClose, onSave, onDelete }: Props & { item: Gear }) {
  const [draft, setDraft] = useState<GearFields>(() => ({ owner_id: item.owner_id, name: item.name, quantity: item.quantity, note: item.note, icon: item.icon, category: item.category }))
  const [missing, setMissing] = useState(false)
  const set = (change: Partial<GearFields>) => setDraft((d) => ({ ...d, ...change }))
  const owners = [...new Set([item.owner_id, me])].filter((id): id is string => !!id)
  const save = async () => {
    const name = draft.name.trim()
    if (!name) return setMissing(true)
    if (await onSave(item, { ...draft, name, quantity: draft.quantity.trim(), note: draft.note.trim() })) onClose()
  }
  return (
    <div className="grid gap-5">
      <Field label="מה מביאים?" value={draft.name} maxLength={120} error={missing ? 'קלף בלי שם זה סתם נייר.' : null}
        onChange={(e) => { const name = e.target.value; setMissing(false); setDraft((d) => ({ ...d, name, ...reguess(d, name) })) }} />
      <div className="grid grid-cols-[7rem_1fr] gap-3">
        <Field label="כמה?" value={draft.quantity} maxLength={60} onChange={(e) => set({ quantity: e.target.value })} />
        <Field label="הערה" value={draft.note} maxLength={200} placeholder="למשל: בלי כבל" onChange={(e) => set({ note: e.target.value })} />
      </div>
      <fieldset>
        <legend className="mb-1 font-semibold">אצל מי הקלף?</legend>
        <div className="gear-choices">
          {owners.map((id) => <label key={id}><input type="radio" name="gear-owner" checked={draft.owner_id === id} onChange={() => set({ owner_id: id })} />{id === me ? 'אצלי' : <MemberName id={id} />}</label>)}
          <label><input type="radio" name="gear-owner" checked={draft.owner_id === null} onChange={() => set({ owner_id: null })} />על השולחן, מחפשים מי יביא</label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 font-semibold">איזו ערימה?</legend>
        <div className="gear-choices">{CATEGORY_IDS.map((id) => <label key={id}><input type="radio" name="gear-category" checked={asCategory(draft.category) === id} onChange={() => set({ category: id })} />{CATEGORIES[id].label}</label>)}</div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 font-semibold">ציור</legend>
        <div className="gear-pictures">{ICON_IDS.map((id) => <label key={id}><input type="radio" name="gear-icon" aria-label={ICON_LABELS[id]} checked={asIcon(draft.icon) === id} onChange={() => set({ icon: id })} /><GearIcon id={id} /></label>)}</div>
      </fieldset>
      <div className="gear-save">
        <Button className="flex-1" onClick={save}>לשמור</Button>
        <Button tone="cream" onClick={() => { onClose(); onDelete(item) }}><Icon name="trash" />למחוק</Button>
      </div>
    </div>
  )
}

export function EditSheet(props: Props) {
  return <Sheet open={!!props.item} onClose={props.onClose} title="לתקן קלף">{props.item && <EditForm key={props.item.id} {...props} item={props.item} />}</Sheet>
}
