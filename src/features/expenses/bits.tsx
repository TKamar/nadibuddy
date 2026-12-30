import { Face } from '@/art/Face'
import { useMemberMap } from '@/data/members'
import { formatMoney } from '@/lib/format'

export const CHIP = { owe: '#E8255B', owed: '#7FE7C4' }

/** An amount that always shows its direction. */
export const Signed = ({ agorot, className = '' }: { agorot: number; className?: string }) => (
  <bdi dir="ltr" className={`money whitespace-nowrap ${className}`}>{agorot > 0 ? '+' : ''}{formatMoney(agorot)}</bdi>
)

/** A person's card reduced to its portrait, as it lies at the edge of the table. */
export function MiniCard({ id }: { id: string }) {
  const m = useMemberMap().get(id)
  return <span className="paper expenses-mini" aria-hidden="true"><Face id={id} color={m?.color ?? 'gold'} accessory={m?.accessory ?? 'none'} preserveAspectRatio="xMidYMax slice" className="expenses-mini-face" /></span>
}

export const useName = () => {
  const map = useMemberMap()
  return (id: string) => map.get(id)?.display_name ?? 'קלף אבוד'
}

const day = new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'long' })
export const shortDate = (iso: string) => day.format(new Date(iso))
