/** 123450 -> "₪1,234.50", 5000 -> "₪50" */
export function formatMoney(agorot: number): string {
  const n = Math.abs(agorot), whole = Math.floor(n / 100).toLocaleString('en-US'), rest = n % 100
  return `${agorot < 0 ? '-' : ''}₪${whole}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`
}

const TZ = 'Asia/Jerusalem'
const wall = (d: Date) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`
}
/** For <input type="datetime-local">, always in Israel time whatever the device says. */
export const toLocalInput = (iso: string | null) => (iso ? wall(new Date(iso)) : '')
export function fromLocalInput(local: string): string | null {
  if (!local) return null
  const asUtc = Date.parse(`${local}:00Z`)
  let t = asUtc
  for (let i = 0; i < 2; i++) t = asUtc - (Date.parse(`${wall(new Date(t))}:00Z`) - t)
  return new Date(t).toISOString()
}
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('he-IL', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

export const whatsappUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`
