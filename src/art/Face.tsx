import { useId, type SVGProps } from 'react'
import { useFacePhoto } from '@/data/faces'
import { INK, Part } from './Part'

const COLORS: Record<string, string> = { gold: '#FFC145', ember: '#FF7A45', crimson: '#F0557F', mint: '#7FE7C4', sky: '#7CC4F5', plum: '#B79BEE' }
export const CARD_COLORS = Object.keys(COLORS)
export const cardColor = (name: string) => COLORS[name] ?? COLORS.gold!

const SKINS = ['#F6BF95', '#EFAF7E', '#DB9562', '#C27E50', '#F9CDA8']
const HAIRS = ['#2B1B22', '#3E2723', '#5B3A21', '#8A5A2B', '#C98B3A', '#22222E']

const hash = (s: string) => { let h = 7; for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h }

const HAIR: ((c: string) => React.ReactNode)[] = [
  (c) => <Part w={4} dx={-1.5} dy={1.5} fill={c} d="M20 50C14 22 30 10 52 11s36 14 30 40c-4-4-6-9-6-14-18 2-36-2-44-9-2 9-6 16-12 22Z" />,
  (c) => <Part w={4} dx={-1.5} dy={1.5} fill={c} d="M19 52c-6-6-6-14 0-18-2-9 5-16 13-15 3-8 14-10 20-5 7-5 17-2 19 6 8 0 14 7 11 15 5 5 5 13-1 17-2-6-5-10-8-13-14 1-32 0-46-2-3 4-6 9-8 15Z" />,
  (c) => <Part w={4} dx={-1.5} dy={1.5} fill={c} d="M19 48c-2-24 12-36 32-36s33 12 31 36c-3-6-5-12-5-17-16-5-36-5-52 0 0 6-3 12-6 17Z" />,
  (c) => <Part w={4} dx={-1.5} dy={1.5} fill={c} d="M18 82c-8-34-6-70 33-71 40 1 41 37 33 71-6 2-10 0-12-3 6-14 6-30 2-42-14 0-28-4-36-10-6 8-12 12-13 20-1 12 1 22 5 32-2 3-6 5-12 3Z" />,
  (c) => <><Part w={4} dx={-1.5} dy={1.5} fill={c} d="M38 14c-4-12 28-14 26 0-2 8-24 8-26 0Z" /><Part w={4} dx={-1.5} dy={1.5} fill={c} d="M20 48c-4-22 10-35 31-35s35 13 31 35c-4-4-7-10-8-15-16 1-32-1-44-5-3 8-6 14-10 20Z" /></>,
  () => null,
]
const MOUTH = [
  <Part key="0" w={3.5} dx={0} dy={0} fill="#FFF6E5" d="M37 70c9 3 19 3 28 0-1 9-7 13-14 13s-13-4-14-13Z" />,
  <path key="1" d="M38 73c8 8 18 8 26 0" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />,
  <path key="2" d="M39 75c9 5 18 2 24-5" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />,
  <Part key="3" w={3.5} dx={0} dy={0} fill="#7A1F2E" d="M42 71c6-3 12-3 18 0 1 7-3 12-9 12s-10-5-9-12Z" />,
]
const BEARD = [null, null, (c: string) => <Part w={4} dx={-1.5} dy={1.5} fill={c} d="M22 58c5 6 8 10 14 8 9-6 21-6 30 0 6 2 9-2 14-8 1 24-10 35-29 35S21 82 22 58Z" />]

function Accessory({ name }: { name: string }) {
  switch (name) {
    case 'shades': return <><Part w={4} dx={0} dy={0} fill={INK} d="M26 46h20l-2 12c-4 5-13 5-16 0l-2-12Zm30 0h20l-2 12c-4 5-13 5-16 0l-2-12Z" /><path d="M20 45h62" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d="m31 50 6 0m24 0 6 0" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></>
    case 'chef': return <Part w={4} dx={-1.5} dy={1.5} fill="#FFFDF8" d="M27 26C12 22 16 4 31 7c4-9 21-12 28-3 13-7 27 6 19 17-2 3-5 5-8 6l-1 9H28l-1-10Z" />
    case 'cap': return <Part w={4} dx={-1.5} dy={1.5} fill="#E8255B" d="M21 34C20 17 34 8 51 8s31 9 30 25l17 5c1 5-3 7-8 6-20-6-46-7-69-3v-7Z" />
    case 'mustache': return <Part w={3} dx={0} dy={0} fill={INK} d="M51 66c-5-5-13-4-17 1-3 3-7 3-9 1 1 8 9 11 16 9 5-1 8-4 10-7 2 3 5 6 10 7 7 2 15-1 16-9-2 2-6 2-9-1-4-5-12-6-17-1Z" />
    case 'flower': return <g transform="translate(76 26)">{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 8} cy={Math.sin((a * Math.PI) / 180) * 8} r="6" fill="#F0557F" stroke={INK} strokeWidth="3" />)}<circle r="5" fill="#FFC145" stroke={INK} strokeWidth="3" /></g>
    default: return null
  }
}

/** A member's portrait: their photo when they added one (unless `drawn`), otherwise a drawing. Features follow from the id, so everyone looks different but stays the same on every phone. */
export function Face({ id, color, accessory, plain, drawn, ...rest }: { id: string; color: string; accessory: string; plain?: boolean; drawn?: boolean } & Omit<SVGProps<SVGSVGElement>, 'id' | 'color'>) {
  const h = hash(id), skin = SKINS[h % 5]!, hair = HAIRS[(h >>> 4) % 6]!, style = (h >>> 8) % 6, beard = BEARD[(h >>> 12) % 3]
  const photo = useFacePhoto(id), clip = `face${useId().replace(/\W/g, '')}`
  if (photo && !drawn) return (
    <svg viewBox="0 0 102 102" aria-hidden="true" {...rest}>
      {/* The card colour becomes the picture frame. */}
      {plain ? <>
        <clipPath id={clip}><circle cx="51" cy="52" r="37" /></clipPath>
        <circle cx="51" cy="52" r="45" fill={cardColor(color)} stroke={INK} strokeWidth="4" />
        <image href={photo} x="14" y="15" width="74" height="74" clipPath={`url(#${clip})`} />
        <circle cx="51" cy="52" r="37" fill="none" stroke={INK} strokeWidth="3" />
      </> : <>
        <clipPath id={clip}><rect x="9" y="9" width="84" height="84" rx="5" /></clipPath>
        <rect width="102" height="102" fill={cardColor(color)} />
        <image href={photo} x="9" y="9" width="84" height="84" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} />
        <rect x="9" y="9" width="84" height="84" rx="5" fill="none" stroke={INK} strokeWidth="3" />
      </>}
    </svg>
  )
  return (
    <svg viewBox="0 0 102 102" aria-hidden="true" {...rest}>
      {!plain && <rect width="102" height="102" fill={cardColor(color)} />}
      <Part w={4} dx={-1.5} dy={1.5} fill={plain ? cardColor(color) : '#FFF6E5'} d="M8 112c2-16 14-22 30-22h26c16 0 28 6 30 22H8Z" />
      <Part w={4} dx={-1.5} dy={1.5} fill={skin} d="M23 50c-8-3-12 3-10 10s7 10 12 8l-2-18ZM79 50c8-3 12 3 10 10s-7 10-12 8l2-18Z" />
      <Part w={4} dx={-1.5} dy={1.5} fill={skin} d="M22 44c0-20 11-30 29-30s29 10 29 30v14c0 22-12 34-29 34S22 80 22 58V44Z" />
      {beard?.(hair)}
      {HAIR[style]!(hair)}
      <circle cx="38" cy="51" r="4" fill={INK} /><circle cx="64" cy="51" r="4" fill={INK} />
      <path d={h & 1 ? 'M31 42c4-4 9-4 13-1M58 41c4-3 9-3 13 1' : 'M31 40l13 1M58 41l13-3'} stroke={hair} strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <path d="M51 53c-2 5-5 8-1 10" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      {MOUTH[(h >>> 16) % 4]}
      <Accessory name={accessory} />
    </svg>
  )
}
