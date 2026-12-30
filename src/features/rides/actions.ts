import { cancelRide, createRide, joinRide, leaveRide, releaseGroom, takeGroom, updateRide, type Car, type RideDraft } from '@/data/rides'
import type { AppError } from '@/data/errors'
import type { Member } from '@/data/members'
import { confirm } from '@/ui/confirm'
import { toast } from '@/ui/toast'

type People = Map<string, Member>
/** Isolated, so an English name does not reorder the Hebrew around it. */
export const nameOf = (people: People, id: string) => `\u2068${people.get(id)?.display_name ?? 'קלף אבוד'}\u2069`
const list = (names: string[]) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ו${names.at(-1)!}`

/**
 * Asks first when local data already shows that a confirmation is needed; otherwise asks when the server says so.
 * Resolves to true when the change went through, false when it failed, null when the person changed their mind.
 */
async function withConsent(code: string, needed: boolean, ask: () => Promise<boolean>, run: (confirmed: boolean) => Promise<AppError | null>): Promise<boolean | null> {
  if (needed && !(await ask())) return null
  const error = await run(needed)
  if (needed || error?.code !== code) return !error
  return (await ask()) ? !(await run(true)) : null
}

const askToMove = (people: People, from: Car | null, driving: boolean) => () => confirm({
  title: driving ? 'לעבור להגה?' : 'להחליף רכב?',
  body: from ? `יש לך מקום ברכב של ${nameOf(people, from.driver_id)}. אם ממשיכים, המקום הזה מתפנה.` : 'כבר יש לך מקום ברכב אחר. אם ממשיכים, המקום הזה מתפנה.',
  yes: driving ? 'כן, אני נוהג' : 'להחליף רכב', no: 'להישאר שם',
})

export async function openCar(me: string, people: People, riding: Car | null, draft: RideDraft) {
  const ok = await withConsent('confirm_move', !!riding, askToMove(people, riding, true), (yes) => createRide(me, draft, yes))
  if (ok) toast('הרכב על הכביש. עכשיו מחכים לנוסעים.')
  return ok
}
export async function changeCar(id: string, draft: RideDraft) {
  const ok = !(await updateRide(id, draft))
  if (ok) toast('פרטי הנסיעה עודכנו')
  return ok
}
export async function hopIn(me: string, people: People, riding: Car | null, car: Car) {
  if (await withConsent('confirm_move', !!riding, askToMove(people, riding, false), (yes) => joinRide(me, car.id, yes))) toast('יש לך מקום. נשאר רק להגיע בזמן.')
}
export async function hopOut(me: string, car: Car) {
  if (!(await leaveRide(me))) toast('המקום התפנה', { undo: () => void joinRide(me, car.id, false) })
}
export async function crownMe(people: People, crowned: Car | null, mine: Car) {
  if (mine.free < 1) return toast('הרכב מלא. מישהו צריך לעבור רכב כדי לפנות מקום למלך.', { tone: 'bad' })
  await withConsent('confirm_handover', !!crowned, () => confirm({
    title: 'להעביר את הכתר?',
    body: crowned ? `חתן השמחה כבר רשום ברכב של ${nameOf(people, crowned.driver_id)}. אם ממשיכים, הוא עובר אליך והכתר איתו.` : 'מישהו הקדים אותך וחתן השמחה כבר רשום אצלו. אם ממשיכים, הוא עובר אליך והכתר איתו.',
    yes: 'להעביר אליי', no: 'להשאיר שם',
  }), (yes) => takeGroom(mine.id, yes))
}
export async function uncrown(car: Car) {
  if (!(await releaseGroom(car.id))) toast('הכתר חזר לקופסה. חתן השמחה מחפש הסעה.')
}
export async function scrapCar(people: People, car: Car, own: boolean) {
  const losing = [...car.passengers.map((id) => nameOf(people, id)), ...(car.groom ? ['נדב NadiBuddy'] : [])]
  const left = losing.length === 0 ? 'אף אחד עוד לא תפס מקום, אז אף אחד לא נשאר על המדרכה.'
    : `אם מבטלים, נשארים בלי הסעה: ${list(losing)}.${car.passengers.length ? ' מי שישב ברכב יקבל הודעה.' : ''}`
  if (await confirm({ title: own ? 'לבטל את הרכב שלך?' : `לבטל את הרכב של ${nameOf(people, car.driver_id)}?`, body: left, yes: 'לבטל את הרכב', no: 'להשאיר', danger: true }) && !(await cancelRide(car.id)))
    toast('הרכב ירד מהכביש')
}
