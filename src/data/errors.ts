/** Server refusal codes (raised in supabase/migrations) and what to tell people about them. */
const MESSAGES: Record<string, string> = {
  bad_invite: 'הקישור הזה לא מתאים לחפיסה. בקשו בקבוצה את הקישור העדכני.',
  bad_name: 'צריך שם, עד 40 תווים.',
  groom_name: 'חתן השמחה לא מארגן לעצמו את המסיבה. שם אחר?',
  name_taken: 'השם הזה כבר בחפיסה.',
  already_connected: 'הקלף הזה כבר מחובר במכשיר אחר',
  no_such_member: 'הקלף הזה כבר לא בחפיסה. בחרו קלף אחר.',
  not_a_member: 'החיבור נותק. פתחו שוב את הקישור מהקבוצה.',
  not_allowed: 'את זה יכול לשנות רק מי שרשם את זה.',
  already_claimed: 'מישהו הקדים אותך ולקח את זה.',
  no_participants: 'צריך לפחות משתתף אחד בחלוקה.',
  has_money: 'יש לקלף הזה הוצאות או החזרים, אז אי אפשר להוציא אותו מהחפיסה.',
  ride_full: 'שנייה לפניך מישהו תפס את המקום האחרון. יש עוד רכבים!',
  no_ride: 'הרכב הזה כבר לא ברשימה.',
  driver_cannot_ride: 'יש לך רכב משלך. קודם מבטלים אותו, ואז מצטרפים.',
  seats_taken: 'כבר יושבים שם יותר אנשים מזה. קודם מישהו צריך לרדת.',
  bad_seats: 'אפשר בין מקום אחד לארבעה.',
  bad_pin: 'הקוד צריך להיות 4 ספרות.',
  weak_pin: 'את הקוד הזה כולם ינחשו. נסו משהו פחות צפוי.',
  over_request_rate_limit: 'יותר מדי הצטרפו עכשיו מאותה רשת. הכי מהר לעבור מ־Wi-Fi לגלישה סלולרית ולנסות שוב. אפשר גם לחכות כמה דקות.',
  no_room_for_groom: 'הרכב מלא. מישהו צריך לעבור רכב כדי לפנות מקום למלך.',
}

export type AppError = { code: string; message: string; offline: boolean }

export function toAppError(e: unknown): AppError {
  const raw = (e ?? {}) as { message?: string; code?: string; name?: string }
  const text = raw.message ?? ''
  const offline = !navigator.onLine || /failed to fetch|networkerror|load failed|network request failed|fetch failed/i.test(text)
  if (offline) return { code: 'offline', offline, message: 'אין קליטה. בדקו את החיבור ונסו שוב.' }
  const code = text in MESSAGES || /^[a-z_]+$/.test(text) ? text : raw.code || 'unknown'
  return { code, offline, message: MESSAGES[code] ?? 'משהו נשרף בדרך לשרת. נסו שוב עוד רגע.' }
}

/** Awaits a Supabase call and throws an AppError when it fails. */
export async function call<T>(request: PromiseLike<{ data: T; error: unknown }>): Promise<T> {
  let result
  try { result = await request } catch (e) { throw toAppError(e) }
  if (result.error) throw toAppError(result.error)
  return result.data
}
