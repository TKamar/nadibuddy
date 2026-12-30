import { useRef, useState } from 'react'
import { CARD_COLORS, cardColor, Face } from '@/art/Face'
import type { AppError } from '@/data/errors'
import { dropPhoto, savePhoto } from '@/data/faces'
import { removeMember, updateMember, type Member } from '@/data/members'
import { signOut, useExtras, useHasPin, useMe } from '@/data/session'
import { cleanName } from '@/lib/names'
import { Button, Field } from '@/ui/bits'
import { confirm } from '@/ui/confirm'
import { PersonCard } from '@/ui/PersonCard'
import { Sheet } from '@/ui/Sheet'
import { toast } from '@/ui/toast'
import { PhotoCrop } from './PhotoCrop'
import { PinSection } from './PinSection'

const COLOR_NAMES: Record<string, string> = { gold: 'זהב', ember: 'גחלת', crimson: 'ארגמן', mint: 'מנטה', sky: 'שמיים', plum: 'שזיף' }
const ACCESSORIES: [string, string][] = [['none', 'בלי כלום'], ['shades', 'משקפי שמש'], ['chef', 'כובע שף'], ['cap', 'כובע מצחייה'], ['mustache', 'שפם'], ['flower', 'פרח']]

export function ProfileSheet({ member, onClose }: { member: Member | null; onClose: () => void }) {
  return <Sheet open={!!member} onClose={onClose} title="הקלף">{member && <ProfileForm key={member.id} member={member} onClose={onClose} />}</Sheet>
}

function ProfileForm({ member, onClose }: { member: Member; onClose: () => void }) {
  const me = useMe(), extras = useExtras(), hasPin = useHasPin()
  const mine = member.id === me, canEdit = mine || extras
  const [name, setName] = useState(member.display_name)
  const [color, setColor] = useState(member.color)
  const [accessory, setAccessory] = useState(member.accessory)
  const [error, setError] = useState<string | null>(null)

  const [file, setFile] = useState<File | null>(null)
  const picker = useRef<HTMLInputElement>(null)

  const save = async () => {
    const display_name = cleanName(name)
    if (!display_name) return setError('קלף בלי שם זה ג׳וקר. צריך שם.')
    const err = await updateMember(member.id, { display_name, color, accessory })
    if (err?.code === '23505') return setError('השם הזה כבר בחפיסה. הוסיפו אות משם המשפחה.')
    if (!err) { toast('הקלף עודכן'); onClose() }
  }
  const remove = async () => {
    if (!(await confirm({ title: 'להוציא מהחפיסה?', body: 'הקלף יימחק. הציוד שלו יעבור ל"מי מביא?" והרכב שלו יתבטל.', yes: 'להוציא', danger: true }))) return
    if (!(await removeMember(member))) { toast('הקלף יצא מהחפיסה'); onClose() }
  }
  const leave = async () => {
    if (!hasPin) return toast('רגע, קודם בוחרים קוד אישי. בלעדיו אי אפשר לחזור לקלף.')
    const body = 'הקלף וכל מה שעליו נשארים. כדי לחזור אליו צריך את הקוד האישי.'
    if (!(await confirm({ title: 'להתנתק מהקלף?', body, yes: 'להתנתק' }))) return
    try { await signOut() } catch (e) { toast((e as AppError).message) }
  }
  if (file) return <PhotoCrop file={file} onCancel={() => setFile(null)} onDone={async (blob) => { if (await savePhoto(member, blob)) { toast('התמונה על הקלף'); setFile(null) } }} />
  return (
    <>
      <div className="mx-auto w-36 pb-2"><PersonCard member={{ ...member, display_name: name || '?', color, accessory }} /></div>
      {canEdit && (
        <div className="flex flex-wrap justify-center gap-3">
          <input ref={picker} type="file" accept="image/*" className="hidden" aria-label="בחירת תמונה" onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = '' }} />
            <Button tone="gold" onClick={() => picker.current?.click()}>{member.photo ? 'להחליף תמונה' : 'להעלות תמונה'}</Button>
          {member.photo && <Button tone="cream" onClick={async () => { if (await dropPhoto(member)) toast('התמונה ירדה מהקלף') }}>להסיר תמונה</Button>}
        </div>
      )}
      {canEdit && (
        <form onSubmit={(e) => { e.preventDefault(); void save() }} className="mt-4 space-y-5">
          <Field label="השם על הקלף" value={name} maxLength={40} error={error} onChange={(e) => { setName(e.target.value); setError(null) }} />
          <fieldset><legend className="mb-2 font-semibold">{member.photo ? 'צבע המסגרת' : 'צבע'}</legend>
            <div className="flex flex-wrap gap-2.5">{CARD_COLORS.map((c) => (
              <label key={c} className="tap relative cursor-pointer"><input type="radio" name="color" className="peer sr-only" checked={color === c} onChange={() => setColor(c)} aria-label={COLOR_NAMES[c]} />
                <span className="block size-11 rounded-lg ring-2 ring-ink peer-checked:ring-4 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-crimson" style={{ background: cardColor(c) }} /></label>
            ))}</div>
          </fieldset>
          {!member.photo && <fieldset><legend className="mb-2 font-semibold">תוספת</legend>
            <div className="grid grid-cols-6 gap-2">{ACCESSORIES.map(([a, label]) => (
              <label key={a} className="cursor-pointer"><input type="radio" name="accessory" className="peer sr-only" checked={accessory === a} onChange={() => setAccessory(a)} aria-label={label} />
                <Face id={member.id} color={color} accessory={a} className="w-full rounded-lg opacity-60 ring-2 ring-ink peer-checked:opacity-100 peer-checked:ring-4 peer-checked:ring-crimson peer-focus-visible:outline-3 peer-focus-visible:outline-crimson" /></label>
            ))}</div>
          </fieldset>}
          <PinSection {...(!mine && { friendId: member.id })} />
          <div className="flex flex-wrap gap-3"><Button className="flex-1" onClick={save}>לשמור את הקלף</Button>
            {extras && !mine && <Button tone="danger" onClick={remove}>להוציא מהחפיסה</Button>}</div>
        </form>
      )}
      {mine && <button type="button" className="tap mt-4 w-full font-semibold underline underline-offset-4" onClick={leave}>להתנתק ולהיכנס עם קלף אחר</button>}
    </>
  )
}
