import type { SVGProps } from 'react'

export type SuitName = 'crown' | 'skewer' | 'beer' | 'flame' | 'ring'

/** The custom suits. Single-colour (currentColor) with knocked-out details, 48x48 grid. */
const shapes: Record<SuitName, React.ReactNode> = {
  crown: (
    <path fillRule="evenodd" d="M5 37 2 14c4 1 7 4 9 8 1-7 5-12 12-17 7 5 12 10 13 17 2-4 5-7 10-8l-4 23H5Zm3 3h33l-1 5H9l-1-5Zm16-10 5-5-5-7-5 7 5 5Z" />
  ),
  skewer: (
    <path fillRule="evenodd" d="M43 2 46 5l-6 6 2 3c1 2 1 3-1 5l-4 3-1 1 1 2c1 2 1 4-1 5l-4 4-2 0 0 2c0 2 0 3-2 4l-4 3c-2 1-3 1-5-1l-2-2L5 52l-3-3 11-12-2-2c-2-2-2-4 0-5l4-4 2-1-1-2c-1-2 0-4 1-5l5-4 2 0 0-2c0-2 1-3 2-4l5-3c2-1 3-1 5 1l2 2 6-6ZM19 23l9 9 2-2-9-9-2 2Z" transform="translate(0 -3)" />
  ),
  beer: (
    <path fillRule="evenodd" d="M9 15C4 14 3 8 8 6c1-5 8-6 11-3 4-3 10-2 12 2 6-1 9 6 5 10h1c6 0 9 4 9 9v7c0 6-4 9-9 9h-2v3c0 2-1 3-3 3H12c-2 0-3-1-3-3V15Zm26 6v13h2c2 0 3-1 3-3v-7c0-2-1-3-3-3h-2ZM15 21v18h4V21h-4Zm9 0v18h4V21h-4Z" />
  ),
  flame: (
    <path fillRule="evenodd" d="M27 1c2 8 14 14 14 28 0 10-7 17-17 17S7 39 7 29c0-7 4-11 7-16 1 4 2 6 5 7 0-8 3-14 8-19Zm-2 24c-1 4-7 6-7 12 0 4 3 6 6 6s7-2 7-7c0-5-4-7-6-11Z" />
  ),
  ring: (
    <path fillRule="evenodd" d="m16 2 h16l5 6-8 9a15 15 0 1 1-10 0l-8-9 5-6Zm8 20a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-6-15-1 2 7 7 7-7-1-2H18Z" />
  ),
}

export function Suit({ name, ...rest }: { name: SuitName } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" {...rest}>
      {shapes[name]}
    </svg>
  )
}
