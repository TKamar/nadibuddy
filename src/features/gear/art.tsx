import type { SVGProps } from 'react'
import { INK, Part } from '@/art/Part'
import { cardColor } from '@/art/Face'

type P = SVGProps<SVGSVGElement>
const CREAM = '#FFF6E5'

/** An oven mitt in the person's colour, gripping the fan from the front. */
export const Mitt = ({ tone, ...p }: { tone: string } & P) => (
  <svg viewBox="0 0 130 112" aria-hidden="true" {...p}>
    <Part fill={cardColor(tone)} d="M34 82C26 40 36 10 66 9s42 30 34 73H34Z" />
    <Part fill={cardColor(tone)} d="M42 66C28 66 8 50 10 36c2-12 18-10 24 0 4 7 10 12 18 14" />
    <path d="M54 24v24M68 20v26M82 26v22" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity=".35" />
    <Part fill={CREAM} d="M30 78c20-6 54-6 74 0 4 8 4 18 0 26-20 6-54 6-74 0-4-8-4-18 0-26Z" />
    <path d="M44 84v16m16-18v18m16-18v18m14-16v14" stroke="#E8255B" strokeWidth="5" strokeLinecap="round" />
  </svg>
)

/** Two open mitts shrugging, and the moth that lives in them. */
export const EmptyMitts = ({ tone, ...p }: { tone: string } & P) => (
  <svg viewBox="0 0 240 110" aria-hidden="true" {...p}>
    {[1, -1].map((s) => (
      <g key={s} transform={s < 0 ? 'matrix(-1 0 0 1 240 0)' : undefined}>
        <g transform="rotate(-24 50 60)">
          <Part fill={cardColor(tone)} d="M10 46c-8-14 4-24 14-14l12 12c12-6 38-6 54 2 14 8 14 26 0 33-20 9-52 9-66 0C12 72 14 56 10 46Z" />
          <path d="M34 60c14-5 32-4 44 2" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" opacity=".4" />
        </g>
        <Part fill={CREAM} d="m70 66 20-14c8 6 14 18 14 28l-20 14c-8-6-14-16-14-28Z" />
      </g>
    ))}
    <g transform="translate(68 -6)"><g className="gear-moth">
      <path d="M120 58c-6-10 8-12 2-22" stroke={CREAM} strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" fill="none" opacity=".7" />
      <Part w={3.5} dx={-1} dy={1} fill="#D9C3A0" d="M120 22c-6-14-24-14-22-2 1 8 12 12 22 8 10 4 21 0 22-8 2-12-16-12-22 2Z" />
      <path d="M120 16v18M118 15l-5-8m9 8 5-8" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </g></g>
  </svg>
)

/** Chalk outlines where cards should be, with a lone olive pit. For an empty table. */
export const BareTable = (p: P) => (
  <svg viewBox="0 0 280 150" aria-hidden="true" {...p}>
    <g fill="none" stroke={CREAM} strokeWidth="4" strokeDasharray="10 9" strokeLinecap="round" opacity=".75">
      <rect x="36" y="22" width="76" height="106" rx="10" transform="rotate(-9 74 75)" /><rect x="168" y="22" width="76" height="106" rx="10" transform="rotate(8 206 75)" />
    </g>
    <g transform="rotate(3 140 70)">
      <Part fill={CREAM} d="M110 14h60c6 0 10 4 10 10v92c0 6-4 10-10 10h-60c-6 0-10-4-10-10V24c0-6 4-10 10-10Z" />
      <path d="M124 54c0-22 34-22 34 0 0 14-17 14-17 28m0 18v.1" stroke="#B8123F" strokeWidth="11" strokeLinecap="round" fill="none" />
    </g>
    <Part w={3.5} dx={-1} dy={1} fill="#A5603A" d="M256 128c4-6 14-6 16 0s-4 10-9 9-9-4-7-9Z" />
  </svg>
)
