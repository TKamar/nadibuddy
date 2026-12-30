import type { ReactNode } from 'react'
import { INK, Part } from '@/art/Part'

/** Cars are drawn driving left, on one scale: every seat is PITCH wide, so more seats simply make a longer car. */
export const PITCH = 62, BELT = 114, FLOOR = 158, HEIGHT = 188
const CREAM = '#FFF6E5', GOLD = '#FFC145', LIGHT = '#FFE9BF'

export type Shape = { nose: number; tail: number; back: (cabin: number) => ReactNode; front: (cabin: number, color: string) => ReactNode; shell: (cabin: number) => string; glass: (cabin: number) => string }

const lamp = (x: number, y: number) => <Part fill={GOLD} w={4} dx={-1} dy={1} d={`M${x} ${y - 9}c9 0 13 4 13 9s-4 9-13 9Z`} />
const tailLamp = (x: number, y: number) => <Part fill="#E8255B" w={4} dx={0} dy={0} d={`M${x} ${y}h9v20h-9Z`} />

const wagon: Shape = {
  nose: 72, tail: 20,
  shell: (c) => `M8 ${FLOOR}v-28c0-14 10-20 26-23l34-6L74 48c2-8 8-12 16-12H${64 + c}c8 0 12 4 13 12l6 58 6 10v42Z`,
  glass: (c) => `M74 116 82 54q1-6 8-6H${62 + c}q6 0 7 6l5 62Z`,
  // luggage on the roof rack
  back: (c) => <><path d={`M96 28H${54 + c}M106 28v10M${44 + c} 28v10`} stroke="#C9D3E6" strokeWidth="4" strokeLinecap="round" /><Part fill="#7FE7C4" w={4} dx={-1} dy={1} d={`M100 26V8q0-5 5-5h30q5 0 5 5v18Z`} /><path d="M112 3v23M128 3v23" stroke={INK} strokeWidth="3" /></>,
  front: (c) => <>{lamp(10, 128)}{tailLamp(82 + c, 118)}<path d={`M10 145H${88 + c}`} stroke={CREAM} strokeWidth="5" opacity=".85" /></>,
}

const bus: Shape = {
  nose: 32, tail: 16,
  shell: (c) => `M6 ${FLOOR}v-40c0-10 4-14 8-22L28 44c4-10 10-14 20-14h${c - 16}c12 0 15 6 15 16v112Z`,
  glass: (c) => `M30 116 40 52q2-7 9-7h${c - 26}q8 0 8 8v63Z`,
  back: () => null,
  front: (c) => <><path d={`M8 ${FLOOR}v-34h${c + 37}v34Z`} fill={CREAM} /><path d={`M8 124h${c + 37}`} stroke={INK} strokeWidth="4" /><circle cx="17" cy="137" r="8" fill={GOLD} stroke={INK} strokeWidth="4" />{tailLamp(35 + c, 130)}</>,
}

const buggy: Shape = {
  nose: 78, tail: 34,
  shell: (c) => `M6 ${FLOOR}v-26c0-16 8-22 24-24l46-6h${c + 14}q20 2 20 20v36Z`,
  glass: (c) => `M80 116 90 44H${72 + c}l6 72Z`,
  back: (c) => <Part fill="#574A80" w={6} d={`M${88 + c} 104a21 21 0 1 1 1 42Z`} />,
  // a striped canopy with a scalloped edge
  front: (c) => {
    const n = Math.round((c + 8) / 22), step = (c + 8) / n
    return <>{lamp(8, 130)}<path d={`M${100 + c} 128h12`} stroke="#E8255B" strokeWidth="9" />
      <g className="rides-canopy">{Array.from({ length: n }, (_, i) => <Part key={i} fill={i % 2 ? CREAM : '#E8255B'} w={4} dx={-1} dy={1} d={`M${74 + i * step} 30h${step}v17q${-step / 2} 12 ${-step} 0Z`} />)}</g></>
  },
}

const beetle: Shape = {
  nose: 66, tail: 42,
  shell: (c) => `M8 ${FLOOR}v-24c0-22 22-30 52-32C68 62 86 34 126 34H${22 + c}c42 0 60 32 76 74q6 8 6 20v30Z`,
  glass: (c) => `M68 116C72 78 92 46 128 46H${20 + c}c32 0 44 32 48 70Z`,
  back: () => null,
  front: (c) => <>{lamp(11, 134)}{tailLamp(94 + c, 122)}<path d="M20 116c10-8 22-10 36-10" stroke={CREAM} strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" /><path d={`M${74 + c} 110l14 4m-13 4 14 4`} stroke={INK} strokeWidth="3" strokeLinecap="round" /></>,
}

const SHAPES = [wagon, bus, beetle, buggy]
export const shapeFor = (id: string) => { let h = 11; for (const c of id) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0; return SHAPES[(h >>> 5) % 4]! }
export const isOpenTop = (s: Shape) => s === buggy
export const widthOf = (s: Shape, seats: number) => s.nose + s.tail + PITCH * (seats + 1)
/** Centre of a seat; 0 is the driver. */
export const seatX = (s: Shape, i: number) => s.nose + 3 + PITCH * (i + 0.5)
/** The longest car, which fills the full lane. */
export const MAX_WIDTH = 78 + 34 + PITCH * 5

export const Wheel = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 160)`}>
    <circle r="25" fill={INK} /><circle r="25" fill="none" stroke="#3A2F5E" strokeWidth="3" />
    <g className="rides-wheel"><circle r="14" fill={CREAM} stroke={INK} strokeWidth="4" /><path d="M0-12v24M-12 0h24" stroke={INK} strokeWidth="4" /><circle r="4.5" fill={GOLD} stroke={INK} strokeWidth="3" /></g>
  </g>
)
export const Seat = ({ x }: { x: number }) => <>
  <Part fill="#B8123F" w={4} dx={-1.5} dy={1.5} d={`M${x - 11} 66h22q6 0 6 6v8q0 6-6 6h-22q-6 0-6-6v-8q0-6 6-6Z`} />
  <Part fill="#B8123F" w={4} dx={-1.5} dy={1.5} d={`M${x - 22} 126v-26q0-10 10-10h24q10 0 10 10v26Z`} />
</>
export const GLASS_LIGHT = LIGHT
