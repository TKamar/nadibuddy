import type { SVGProps } from 'react'
import { INK, Part } from './Part'

type P = SVGProps<SVGSVGElement>

/** A big campfire with stones. Used for "all settled" and quiet moments. */
export const Campfire = (p: P) => (
  <svg viewBox="0 0 240 200" aria-hidden="true" {...p}>
    <ellipse cx="120" cy="172" rx="104" ry="18" fill="#0d0b1f" />
    <Part fill="#8A4B2A" d="M58 158 170 128l8 18L66 178l-8-20Z" /><Part fill="#A5603A" d="m182 158-112-30-8 18 112 32 8-20Z" />
    <g className="flicker">
      <Part fill="#FF5A1F" w={6} d="M120 14c6 30 50 46 50 92 0 28-20 48-50 48s-50-20-50-48c0-22 14-34 22-50 6 12 10 16 16 18-2-22 2-42 12-60Z" />
      <Part fill="#FFC145" d="M122 74c4 20 26 28 26 50 0 16-12 28-28 28s-28-12-28-28c0-14 10-20 14-30 4 6 6 8 10 8 0-12 2-20 6-28Z" />
    </g>
    {[24, 62, 104, 148, 190].map((x, i) => <Part key={x} fill={i % 2 ? '#6C5F96' : '#574A80'} d={`M${x} 184c-4-16 8-22 18-20 12 0 18 8 14 20-8 6-24 6-32 0Z`} />)}
  </svg>
)

/** A door with a card-suit peephole: shown to visitors without an invite. */
export const LockedDoor = (p: P) => (
  <svg viewBox="0 0 200 240" aria-hidden="true" {...p}>
    <Part fill="#3A2F5E" w={6} d="M22 232V88c0-48 34-78 78-78s78 30 78 78v144H22Z" />
    <Part fill="#B8123F" w={6} d="M40 232V92c0-38 26-62 60-62s60 24 60 62v140H40Z" />
    <path d="M70 232V46M100 232V32M130 232V46" stroke={INK} strokeWidth="4" opacity=".5" />
    <Part fill="#FFC145" d="M68 92h64v30H68z" />
    <circle cx="86" cy="107" r="8" fill="#fff" stroke={INK} strokeWidth="4" /><circle cx="114" cy="107" r="8" fill="#fff" stroke={INK} strokeWidth="4" />
    <circle cx="88" cy="108" r="3.5" fill={INK} /><circle cx="116" cy="108" r="3.5" fill={INK} />
    <Part fill="#FFC145" d="M136 156a9 9 0 1 1-1 18 9 9 0 0 1 1-18Z" />
  </svg>
)

/** A phone with no bars roasting on a skewer: offline and server errors. */
export const NoSignal = (p: P) => (
  <svg viewBox="0 0 240 180" aria-hidden="true" {...p}>
    <Part fill="#E9EEF8" d="M8 88h224l-8 8H8v-8Z" />
    <Part fill="#FFF6E5" w={6} d="M84 22h72c8 0 14 6 14 14v112c0 8-6 14-14 14H84c-8 0-14-6-14-14V36c0-8 6-14 14-14Z" />
    <Part fill="#3A2F5E" d="M82 38h76v96H82z" />
    <path d="M104 108v-8m14 8V90m14 18V80" stroke="#FFC145" strokeWidth="9" strokeLinecap="round" opacity=".5" /><path d="m96 56 50 58" stroke="#E8255B" strokeWidth="9" strokeLinecap="round" />
    <Part fill="#E8255B" d="M32 74c10-5 22-5 30 0 4 12 4 24 0 36-8 5-20 5-30 0-4-12-4-24 0-36Z" /><Part fill="#4FB58F" d="M180 74c10-5 22-5 30 0 4 12 4 24 0 36-8 5-20 5-30 0-4-12-4-24 0-36Z" />
  </svg>
)
