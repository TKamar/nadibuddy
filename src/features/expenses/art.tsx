import type { SVGProps } from 'react'
import { INK, Part } from '@/art/Part'

/** A poker chip from above. `fill` is the coloured rim. */
export const Chip = ({ fill, ...rest }: { fill: string } & Omit<SVGProps<SVGSVGElement>, 'fill'>) => (
  <svg viewBox="0 0 64 64" aria-hidden="true" {...rest}>
    <circle cx="32" cy="35" r="28" fill={INK} />
    <circle cx="31" cy="32" r="27" fill={fill} />
    <circle cx="32" cy="31" r="22.5" fill="none" stroke="#FFF6E5" strokeWidth="9" strokeDasharray="11.8 11.8" />
    <circle cx="32" cy="31" r="27.5" fill="none" stroke={INK} strokeWidth="3.5" />
    <circle cx="32" cy="31" r="16" fill="#FFF6E5" stroke={INK} strokeWidth="3" />
    <path d="M33 20c1 5 8 8 8 15 0 5-4 8-9 8s-9-3-9-8c0-4 3-6 4-9 1 2 2 3 3 3 0-4 1-7 3-9Z" fill={fill} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </svg>
)

/** An open, empty wallet and the moth that lives in it. */
export const MothWallet = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 260 220" aria-hidden="true" {...p}>
    <ellipse cx="128" cy="200" rx="104" ry="13" fill="#0d0b1f" />
    <Part fill="#5B3A21" w={6} d="M34 108c-2-12 6-20 18-21l150-14c12-1 20 6 21 17l3 40H36l-2-22Z" />
    <Part fill="#3A2F5E" d="M50 112c50-14 110-18 160-12l2 34H52l-2-22Z" />
    <Part fill="#A5603A" w={6} d="M26 122c0-8 6-13 14-12l172 12c10 1 16 7 16 16v42c0 11-7 17-17 17H46c-12 0-20-7-20-18v-57Z" />
    <path d="M40 126l168 11c5 0 8 4 8 9v30c0 6-4 9-9 9H50c-6 0-10-4-10-10v-49Z" fill="none" stroke="#FFC145" strokeWidth="3" strokeDasharray="9 8" strokeLinecap="round" />
    <Part fill="#8A4B2A" w={5} d="M178 144h54c5 0 8 3 8 8v14c0 5-3 8-8 8h-54c-20 0-20-30 0-30Z" />
    <circle cx="186" cy="159" r="6" fill="#FFC145" stroke={INK} strokeWidth="4" />
    <path d="M112 96c-14-12 16-18 4-34" stroke="#FFF6E5" strokeWidth="4" strokeDasharray="1 10" strokeLinecap="round" fill="none" />
    <g transform="rotate(-10 122 38)">
      <g className="expenses-wing"><Part w={4} fill="#F6E3C2" d="M118 40C98 6 66 12 70 34c2 14 26 20 48 6Z" /><circle cx="88" cy="28" r="5" fill="#E8255B" /></g>
      <g className="expenses-wing expenses-wing-b"><Part w={4} fill="#F6E3C2" d="M126 40c20-34 52-28 48-6-2 14-26 20-48 6Z" /><circle cx="156" cy="28" r="5" fill="#E8255B" /></g>
      <Part w={4} dx={0} dy={0} fill="#8A5A2B" d="M122 28c6 0 8 6 7 14-1 9-3 16-7 16s-6-7-7-16c-1-8 1-14 7-14Z" />
      <path d="M119 28c-2-8-6-12-11-13M125 28c2-8 6-12 11-13" stroke="#FFF6E5" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="119" cy="35" r="2" fill={INK} /><circle cx="125" cy="35" r="2" fill={INK} />
    </g>
  </svg>
)
