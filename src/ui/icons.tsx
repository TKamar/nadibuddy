import type { SVGProps } from 'react'

const D = {
  plus: 'M12 4v16M4 12h16', flip: 'M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5', check: 'm4 13 5 6L20 5', close: 'm5 5 14 14M19 5 5 19', trash: 'M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5',
  pencil: 'M4 20l1-5L16 4l4 4L9 19l-5 1Zm10-14 4 4', share: 'M12 3v12M7 8l5-5 5 5M5 13v7h14v-7', pin: 'M12 21c5-6 7-9 7-12a7 7 0 1 0-14 0c0 3 2 6 7 12Zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm5-1.5L21 21', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 3', cart: 'M3 4h3l2 11h10l2-8H7M9 20h.01M17 20h.01', home: 'M4 11l8-7 8 7v9H4v-9Z',
  // points toward the end of the line; mirrored for RTL with .flip-rtl
  chevron: 'm9 5 7 7-7 7',
} as const
export type IconName = keyof typeof D

export function Icon({ name, ...rest }: { name: IconName } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={name === 'chevron' ? 'flip-rtl' : undefined} {...rest}>
      <path d={D[name]} />
    </svg>
  )
}
