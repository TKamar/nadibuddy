import type { SVGProps } from 'react'
import { INK, Part } from './Part'

export function CrownShape() {
  return (
    <>
      <path d="M34 128C70 108 190 108 226 128L222 150C180 134 80 134 38 150Z" fill="#8A3B12" />
      <Part fill="#FFC145" w={6}
        d="M32 146 14 62c14 4 25 14 32 30 2-24 10-40 26-58 3 20 10 34 22 46 2-32 12-54 36-74 22 20 34 42 36 74 12-12 18-26 22-46 16 18 24 34 26 58 7-16 18-26 32-30l-18 84c-46-18-150-18-196 0Z" />
      <path d="M130 26c10 14 16 30 16 48M210 58c4 10 6 18 6 28M72 58c-6 12-8 20-8 32" fill="none" stroke="#FFF6E5" strokeWidth="6" strokeLinecap="round" opacity=".9" />
      <Part fill="#FF9A2B" w={6} d="M30 146c50-20 150-20 200 0l-5 32c-50-17-140-17-190 0l-5-32Z" />
      <path d="m84 104 9 12-13 5" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <Part fill="#E8255B" w={5} d="m130 138 15 13-15 14-15-14 15-13Z" />
      <Part fill="#7FE7C4" w={4} d="M74 146a9 9 0 1 1-1 18 9 9 0 0 1 1-18Z" />
      <Part fill="#7FE7C4" w={4} d="M187 146a9 9 0 1 1-1 18 9 9 0 0 1 1-18Z" />
    </>
  )
}

/** The groom's crown: dented gold with flame-shaped points. */
export function SvgCrown(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 260 190" aria-hidden="true" {...props}>
      <CrownShape />
    </svg>
  )
}
