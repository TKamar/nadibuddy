import type { SVGProps } from 'react'

export const INK = '#16132B'

/**
 * One printed shape: a flat colour that is slightly off-register from its ink outline,
 * like a cheap offset-printed deck of cards.
 */
export function Part({ d, fill, w = 5, dx = -3, dy = 3, ...rest }: {
  d: string; fill: string; w?: number; dx?: number; dy?: number
} & Omit<SVGProps<SVGPathElement>, 'd' | 'fill'>) {
  return (
    <g {...(rest as SVGProps<SVGGElement>)}>
      <path d={d} fill={fill} transform={`translate(${dx} ${dy})`} />
      <path d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  )
}
