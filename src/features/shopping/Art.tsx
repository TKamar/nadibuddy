import type { SVGProps } from 'react'
import { INK, Part } from '@/art/Part'

type P = SVGProps<SVGSVGElement>
const Cart = () => (
  <>
    <path d="M14 46h28l24 92h104" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 46h28l24 92h104" fill="none" stroke="#E9EEF8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <Part fill="#E8255B" w={6} d="M48 66h148l-18 58H64L48 66Z" />
    <path d="M58 86h130M63 105h119M84 66l8 58m28-58v58m38-58-8 58" stroke={INK} strokeWidth="4" opacity=".6" />
    <Part fill="#FFC145" d="M80 150a13 13 0 1 1 0 26 13 13 0 0 1 0-26Zm78 0a13 13 0 1 1 0 26 13 13 0 0 1 0-26Z" />
  </>
)

/** Tumbleweed-level shopping: one lonely olive in a cart. */
export const EmptyCart = (p: P) => (
  <svg viewBox="0 0 220 190" aria-hidden="true" {...p}>
    <ellipse cx="118" cy="176" rx="88" ry="10" fill="#0d0b1f" />
    <path d="M124 60 138 8" stroke="#E9EEF8" strokeWidth="4" strokeLinecap="round" />
    <Part fill="#4FB58F" d="M126 26c12-4 24 4 24 15s-10 18-21 16-17-10-15-18 6-11 12-13Z" />
    <path d="M125 41h.1m12-2h.1" stroke={INK} strokeWidth="6" strokeLinecap="round" /><path d="M127 49c3-3 7-4 10-2" fill="none" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
    <Cart />
  </svg>
)
/** Everything bought. */
export const FullCart = (p: P) => (
  <svg viewBox="0 0 220 190" aria-hidden="true" {...p}>
    <Part fill="#8A4B2A" d="M66 66c-6-22 8-40 28-38 18 2 22 20 16 38H66Z" />
    <Part fill="#4FB58F" d="M104 66 98 22c4-6 8-3 10 2l2-14c6-4 9 1 9 8l8-10c7 0 6 7 2 14l-5 44h-20Z" />
    <Part fill="#FFC145" d="M132 66V30l7-8V8h14v14l7 8v36h-28Z" /><path d="M133 42h26v14h-26z" fill="#FFF6E5" stroke={INK} strokeWidth="4" />
    <Part fill="#FF5A1F" d="M164 66c-2-18 4-30 16-30s16 14 10 30h-26Z" />
    <Cart />
  </svg>
)
