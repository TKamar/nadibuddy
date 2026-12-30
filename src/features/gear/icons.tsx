import type { ReactNode, SVGProps } from 'react'
import { INK, Part } from '@/art/Part'
import { asIcon, type IconId } from './catalog'

const CREAM = '#FFF6E5', EMBER = '#FF5A1F', GOLD = '#FFC145', CRIMSON = '#E8255B', PLUM = '#574A80', STEEL = '#E9EEF8', WOOD = '#A5603A', GREEN = '#4FB58F'
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const P = (p: { d: string; fill: string; w?: number }) => <Part w={4.5} dx={-2} dy={2} {...p} />
const Line = ({ d, w = 4, stroke = INK }: { d: string; w?: number; stroke?: string }) => <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
/** A coloured rod with an ink edge. */
const Rod = ({ d, fill = STEEL }: { d: string; fill?: string }) => <><Line d={d} w={12} /><Line d={d} w={5} stroke={fill} /></>

/** Drawn on a 100x100 grid. */
const ART: Record<IconId, ReactNode> = {
  speaker: <><Line d="M34 13C34 2 66 2 66 13" w={5} /><P fill={PLUM} d="M27 13h46c6 0 9 3 9 9v60c0 6-3 9-9 9H27c-6 0-9-3-9-9V22c0-6 3-9 9-9Z" /><P fill={CREAM} d={ring(50, 63, 20)} /><P fill={CRIMSON} d={ring(50, 63, 9)} /><P fill={GOLD} d={ring(50, 29, 8)} /><Line d="M6 38c-4 8-4 18 0 26M94 38c4 8 4 18 0 26" /></>,
  cooler: <><Rod d="M22 36C22 8 78 8 78 36" fill={GOLD} /><P fill={CRIMSON} d="m13 44 6 42c1 4 3 5 6 5h50c3 0 5-1 6-5l6-42H13Z" /><P fill={CREAM} d="M12 32h76c3 0 5 2 5 4v8c0 2-2 4-5 4H12c-3 0-5-2-5-4v-8c0-2 2-4 5-4Z" /><Line d="M50 57v24M39 63l22 12M61 63 39 75" stroke={CREAM} w={5} /></>,
  chair: <><Rod d="M26 58 72 92M74 58 28 92" /><P fill={EMBER} d="M27 10h46c3 0 5 2 5 5l3 36H19l3-36c0-3 2-5 5-5Z" /><path d="M36 12v37M50 12v37M64 12v37" stroke={CREAM} strokeWidth="6" /><P fill={EMBER} d="M14 50h72c4 0 5 3 4 6l-2 7H12l-2-7c-1-3 0-6 4-6Z" /></>,
  table: <><Rod d="M28 46 18 88M72 46l10 42M24 68h52" /><P fill={WOOD} d="M10 32h80c4 0 6 3 6 7s-2 7-6 7H10c-4 0-6-3-6-7s2-7 6-7Z" /><P fill={CREAM} d="M40 12h20v20H40z" /><P fill={GOLD} d="M40 18h20v14H40z" /></>,
  sleepingbag: <g transform="rotate(14 50 50)"><P fill={GREEN} d="M24 36C24 4 76 4 76 36v40c0 24-52 24-52 0V36Z" /><P fill={CREAM} d={ring(50, 33, 19)} /><P fill="#EFAF7E" d={ring(50, 35, 13)} /><Line d="M43 34c1 2 4 2 5 0m5 0c1 2 4 2 5 0M47 42c2 1 4 1 6 0" w={3} /><Line d="M50 54v38" w={3.5} /><P fill={GOLD} d="M46 56h8v8h-8z" w={3} /></g>,
  tent: <><P fill={EMBER} d="M50 16 95 86H5L50 16Z" /><P fill={GOLD} d="M50 16 72 86H28L50 16Z" /><P fill={INK} d="M50 42 63 86H37l13-44Z" /><Line d="M50 16 45 8m5 8 5-8" /></>,
  blanket: <><P fill={CRIMSON} d="M14 60h72c6 0 9 4 9 11s-3 12-9 12H14c-6 0-9-5-9-12s3-11 9-11Z" /><P fill={GOLD} d="M16 38h68c6 0 9 4 9 11s-3 11-9 11H16c-6 0-9-4-9-11s3-11 9-11Z" /><P fill={CRIMSON} d="M18 16h64c6 0 9 4 9 11s-3 11-9 11H18c-6 0-9-4-9-11s3-11 9-11Z" /><path d="M30 18v18M70 18v18M30 63v18M70 63v18" stroke={CREAM} strokeWidth="6" /><path d="M46 40v18m10-18v18" stroke={EMBER} strokeWidth="5" /></>,
  lights: <><Line d="M4 20c20 22 32 20 46 12s28-10 46 8" w={5} />{[[20, 34, CRIMSON], [50, 33, GOLD], [80, 34, GREEN]].map(([x, y, c]) => <g key={x} transform={`translate(${x} ${y})`}><P fill={c as string} d="M0 10c9 6 15 14 15 22 0 9-7 15-15 15s-15-6-15-15c0-8 6-16 15-22Z" /><P fill={PLUM} d="M-6 0H6v12H-6z" /><Line d="M-6 34c0 4 2 6 5 7" stroke={CREAM} /></g>)}<Line d="m20 89 0 5m30-6v6m30-5v5M36 82l-3 4m31-4 3 4" /></>,
  flashlight: <g transform="rotate(-35 50 50) translate(9 9) scale(.82)"><path d="M60 26 104 8v84L60 74Z" fill={GOLD} opacity=".75" /><P fill={PLUM} d="M4 40h40v20H4c-3 0-5-2-5-5V45c0-3 2-5 5-5Z" /><P fill={CRIMSON} d="M42 38 62 26v48L42 62V38Z" /><P fill={CREAM} d="M62 24c6 0 8 10 8 26s-2 26-8 26V24Z" /><P fill={GOLD} d="M18 36h12v8H18z" w={3.5} /></g>,
  charger: <><Rod d="M50 74c0 20 34 20 34-2V56" fill={CRIMSON} /><P fill={GREEN} d="M28 10h44c4 0 7 3 7 7v52c0 4-3 7-7 7H28c-4 0-7-3-7-7V17c0-4 3-7 7-7Z" /><P fill={GOLD} d="M55 18 34 46h13l-4 22 23-30H52l3-20Z" /><P fill={CREAM} d="M76 42h16v16H76z" /></>,
  cards: <><g transform="rotate(-16 40 56)"><P fill={CRIMSON} d="M20 20h36c4 0 6 2 6 6v52c0 4-2 6-6 6H20c-4 0-6-2-6-6V26c0-4 2-6 6-6Z" /><path d="M23 29h30v46H23z" fill="none" stroke={GOLD} strokeWidth="4" /></g><g transform="rotate(12 60 52)"><P fill={CREAM} d="M44 16h36c4 0 6 2 6 6v54c0 4-2 6-6 6H44c-4 0-6-2-6-6V22c0-4 2-6 6-6Z" /><path d="M63 30c2 9 13 14 13 25 0 9-6 15-14 15s-14-6-14-15c0-6 4-9 6-13 2 3 3 4 5 4 0-6 1-11 4-16Z" fill={CRIMSON} /></g></>,
  guitar: <g transform="rotate(38 50 50)"><P fill={PLUM} d="M44-6h12v14H44z" /><P fill={WOOD} d="M46 6h8v44h-8z" /><P fill={EMBER} d="M50 40c14 0 18 8 15 17-1 5 9 10 9 23 0 14-11 22-24 22S26 94 26 80c0-13 10-18 9-23-3-9 1-17 15-17Z" /><P fill={INK} d={ring(50, 63, 7)} /><P fill={CREAM} d="M39 83h22v6H39z" w={3.5} /><Line d="M50 6v76" w={2.5} stroke={CREAM} /></g>,
  ball: <><P fill={CREAM} d={ring(50, 52, 40)} /><path d="m50 34 17 12-6 20H39l-6-20 17-12Z" fill={INK} /><Line d="M50 34V13M67 46l21-7M61 66l13 18M39 66 26 84M33 46l-21-7" /></>,
  firstaid: <><Rod d="M34 30V16h32v14" fill={CREAM} /><P fill={CRIMSON} d="M14 29h72c4 0 7 3 7 7v44c0 4-3 7-7 7H14c-4 0-7-3-7-7V36c0-4 3-7 7-7Z" /><P fill={CREAM} d="M42 38h16v12h12v16H58v12H42V66H30V50h12V38Z" /></>,
  tongs: <g transform="rotate(24 50 50) translate(4 7) scale(.92)"><P fill="#C9D3E6" d="M44 66 34 24c-2-10-6-16-2-24 8 4 12 14 14 24l8 42H44Z" /><P fill={STEEL} d="M46 66 60 24c2-10 6-16 4-24-9 4-13 14-15 24l-9 42h6Z" /><P fill={CRIMSON} d="M39 60h18l-2 38c0 5-14 5-14 0l-2-38Z" /><P fill="#A5402A" d="M26 4c4-12 42-14 46 0 2 12-8 14-22 13S24 16 26 4Z" /><Line d="M38 3c6-4 14-4 20-1" stroke={CREAM} /></g>,
  knife: <g transform="rotate(-42 50 50)"><P fill={STEEL} d="M40 38h62c2 16-18 26-36 26H40V38Z" /><Line d="M50 46h38" stroke="#fff" /><P fill={WOOD} d="M-6 40h40c4 0 6 2 6 6v12c0 4-2 6-6 6H2c-6 0-12-24-8-24Z" /><path d="M8 52h.1M22 52h.1" stroke={CREAM} strokeWidth="7" strokeLinecap="round" /></g>,
  box: <><P fill={WOOD} d="M12 42h76v44H12z" /><P fill="#C98B5A" d="M12 42 2 24l38-4 10 22H12Zm76 0 10-18-38-4-10 22h38Z" /><P fill={GOLD} d="M42 42h16v16H42z" /><Line d="M22 74h14" /></>,
}

export function GearIcon({ id, ...rest }: { id: string } & Omit<SVGProps<SVGSVGElement>, 'id'>) {
  return <svg viewBox="-2 -2 104 104" aria-hidden="true" {...rest}>{ART[asIcon(id)]}</svg>
}
