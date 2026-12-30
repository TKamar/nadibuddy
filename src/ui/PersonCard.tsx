import { Face } from '@/art/Face'
import { Suit } from '@/art/suits'
import type { CardInfo } from '@/data/session'

const Corner = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={`absolute flex flex-col items-center font-poster text-[17cqw] leading-[.8] font-bold text-crimson-deep ${className}`}>א<Suit name="flame" className="mt-[3cqw] w-[11cqw]" /></span>
)

/** An organiser's playing card. Every card has the same rank, suit and size on purpose. */
export function PersonCard({ member, className = '' }: { member: CardInfo; className?: string }) {
  return (
    <span className={`paper grain person-card ${className}`}>
      <Corner className="start-[5cqw] top-[5cqw]" />
      <Face id={member.id} color={member.color} accessory={member.accessory} className="mx-auto mt-[7cqw] w-[58cqw] rounded-[4cqw] ring-2 ring-ink" />
      <span className="mt-[5cqw] grid flex-1 place-items-center px-[5cqw] pb-[7cqw] text-center font-poster text-[17cqw] leading-[.86] font-bold break-words [overflow-wrap:anywhere]"><bdi className="line-clamp-2">{member.display_name}</bdi></span>
      <Corner className="end-[5cqw] bottom-[5cqw] rotate-180" />
    </span>
  )
}
