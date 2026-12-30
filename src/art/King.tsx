import type { SVGProps } from 'react'
import { INK, Part } from './Part'

const CREAM = '#FFF6E5', EMBER = '#FF5A1F', GOLD = '#FFC145', CRIMSON = '#E8255B', SKIN = '#F4B183'

const rays = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2, b = a + Math.PI / 18, r = 620
  const p = (t: number) => `${(250 + r * Math.cos(t)).toFixed(1)} ${(300 + r * Math.sin(t)).toFixed(1)}`
  return `M250 300 ${p(a)} ${p(b)}Z`
}).join('')

const Index = () => (
  <g>
    <text x="42" y="72" textAnchor="middle" fontFamily="Karantina" fontWeight="700" fontSize="76" fill={CRIMSON}>נ</text>
    <g transform="translate(26 82) scale(.7)" fill={CRIMSON}>
      <path fillRule="evenodd" d="m16 2 h16l5 6-8 9a15 15 0 1 1-10 0l-8-9 5-6Zm8 20a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z" />
    </g>
  </g>
)

function Fist({ x, y, tilt, flip, ring }: { x: number; y: number; tilt: number; flip?: boolean; ring?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${flip ? -1 : 1} 1)`}>
      <Part fill={EMBER} d="M-12 30h24v52h-24z" />
      <Part fill={CREAM} w={6} d="M2 34c26-10 58-8 74 8l10 46c-22 20-66 24-88 6l4-60Z" />
      <Part fill={SKIN} w={6} d="M-20-38h48c20 0 34 14 34 38s-10 46-34 46h-48c-12 0-14-84 0-84Z" />
      {[-38, -17, 4, 25].map((top) => (
        <Part key={top} fill={SKIN} w={4.5} dx={-1} dy={1} d={`M-24 ${top}h46a10.5 10.5 0 0 1 0 21h-46a10.5 10.5 0 0 1 0-21Z`} />
      ))}
      {ring && <Part fill={GOLD} w={4} dx={0} dy={0} d="M-8 3h11v23h-11z" />}
    </g>
  )
}

/** Shoulders, face and tools of the groom-king, without a card around him. Drawn on 500x700. */
export function KingFigure() {
  return (
    <>
      {/* tongs, held like a sceptre */}
      <g transform="rotate(-9 92 380)">
        <Part fill="#C9D3E6" d="M84 470 70 236c-1-22-14-34-12-58 1-10 12-12 16-2 8 20 12 38 13 58l11 234-14 2Z" />
        <Part fill="#E9EEF8" d="M96 470 112 236c2-22 16-32 16-56 0-10-11-13-16-3-9 18-15 36-17 57L82 468l14 2Z" />
        <Part fill={EMBER} d="M80 452h26l-2 52H83l-3-52Z" />
        {/* a steak caught in the tongs */}
        <Part fill="#A5402A" d="M58 172c2-28 36-40 62-26 22 12 22 34 4 42-20 8-32-4-46 4-12 6-21-4-20-20Z" />
        <path d="M76 168c8-10 22-14 34-8" fill="none" stroke={CREAM} strokeWidth="7" strokeLinecap="round" />
      </g>
      {/* skewer, held like a sword */}
      <g transform="rotate(10 410 380)">
        <Part fill="#E9EEF8" d="m404 520 1-430 6-26 6 26 1 430h-14Z" />
        <Part fill={CRIMSON} d="M388 116c12-6 34-6 46 0 5 10 5 24 0 34-14 6-32 6-46 0-5-10-5-24 0-34Z" />
        <Part fill="#A5402A" d="M384 156c14-7 40-7 54 0 5 14 5 32 0 46-16 7-38 7-54 0-5-14-5-32 0-46Z" />
        <Part fill={GOLD} d="M390 208c12-5 30-5 42 0 5 9 5 21 0 30-12 5-30 5-42 0-5-9-5-21 0-30Z" />
        <Part fill="#A5402A" d="M384 244c14-7 40-7 54 0 5 14 5 30 0 44-16 7-38 7-54 0-5-14-5-30 0-44Z" />
        <Part fill="#4FB58F" d="M390 294c12-5 30-5 42 0 5 9 5 19 0 28-12 5-30 5-42 0-5-9-5-19 0-28Z" />
        <path d="M396 168c8-3 16-3 22 0M396 256c8-3 16-3 22 0" fill="none" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* robe and jacket */}
      <Part fill={CRIMSON} w={6} d="M44 720c-6-92 14-176 74-214 38-24 74-30 132-30s94 6 132 30c60 38 80 122 74 214H44Z" />
      <Part fill={INK} d="m190 474 60 118 60-118 54 30-60 216H196l-60-216 54-30Z" />
      <Part fill={CREAM} d="m198 468 52 124 52-124-20 252h-64l-20-252Z" />
      <path d="M250 604v96" stroke={INK} strokeWidth="4" />
      <circle cx="250" cy="626" r="6" fill={INK} /><circle cx="250" cy="664" r="6" fill={INK} />
      {/* ermine collar */}
      <Part fill={CREAM} w={6} d="M112 512c-14-14-6-34 14-36 4-18 26-24 40-14 10-14 28-14 36-2l14 34c-12 14-26 16-36 10-8 16-28 18-38 8-8 10-22 10-30 0Z" />
      <Part fill={CREAM} w={6} d="M388 512c14-14 6-34-14-36-4-18-26-24-40-14-10-14-28-14-36-2l-14 34c12 14 26 16 36 10 8 16 28 18 38 8 8 10 22 10 30 0Z" />
      <path d="m140 486 5 13m28-24 4 13m183-2-5 13m-28-24-4 13" stroke={INK} strokeWidth="8" strokeLinecap="round" />

      {/* head */}
      <Part fill={SKIN} d="M206 420h88v56c-14 20-74 20-88 0v-56Z" />
      <Part fill={SKIN} d="M142 300c-24-10-34 10-28 34 5 20 20 32 38 24l-10-58ZM358 300c24-10 34 10 28 34-5 20-20 32-38 24l10-58Z" />
      <Part fill={SKIN} w={6} d="M144 252c0-70 40-108 106-108s106 38 106 108v72c0 74-44 122-106 122s-106-48-106-122v-72Z" />
      {/* hair */}
      <Part fill="#3B2033" d="M138 290c-12-72 8-150 112-152 104 2 124 80 112 152-14-8-20-30-22-54-20 6-34-2-42-16-16 18-52 22-76 4-14 16-34 22-60 12-2 24-10 46-24 54Z" />
      {/* beard */}
      <Part fill="#3B2033" w={6} d="M138 300c10 22 20 44 40 48 22 4 40-18 72-18s50 22 72 18c20-4 30-26 40-48 8 104-34 172-112 172S130 404 138 300Z" />
      {/* grin */}
      <Part fill={CREAM} d="M196 370c30 10 78 10 108 0 0 36-22 54-54 54s-54-18-54-54Z" />
      <path d="M200 388c32 8 68 8 100 0M230 376l1 46m38-46-1 46" stroke={INK} strokeWidth="3" fill="none" />
      <Part fill="#3B2033" d="M250 350c-22-12-58-4-74 18 26 6 56 6 74-2 18 8 48 8 74 2-16-22-52-30-74-18Z" />
      {/* eyes: one open, one winking */}
      <Part fill="#fff" w={4} dx={0} dy={0} d="M178 288c4-20 40-20 44 0-4 16-40 16-44 0Z" />
      <circle cx="204" cy="286" r="9" fill={INK} /><circle cx="207" cy="282" r="3" fill="#fff" />
      <path d="M280 290c10-16 34-16 44 0M326 282l10-6M328 291l12 0" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M172 262c12-18 36-20 52-8M276 250c18-14 40-10 52 6" stroke="#3B2033" strokeWidth="13" fill="none" strokeLinecap="round" />
      <Part fill="#EE9C6C" d="M246 288c-4 18-20 30-14 42 6 10 32 10 38 0 5-12-12-24-14-42" />
      <circle cx="174" cy="326" r="15" fill={CRIMSON} opacity=".35" /><circle cx="326" cy="326" r="15" fill={CRIMSON} opacity=".35" />

      {/* bow tie */}
      <Part fill={EMBER} d="M250 492c-18-20-46-26-56-18-6 16-6 38 0 54 12 8 38 0 56-20 18 20 44 28 56 20 6-16 6-38 0-54-10-8-38-2-56 18Z" />
      <Part fill={GOLD} d="M236 486h28v30h-28z" />

      {/* fists: four stacked fingers wrapped around each handle */}
      <Fist x={96} y={500} tilt={-9} />
      <Fist x={404} y={500} tilt={10} flip ring />

      {/* fire and smoke he rises from */}
      <path d="M-10 720V640c22-8 28-30 24-56 26 14 38 34 38 60 14-10 20-26 18-44 28 22 42 48 40 78 14-6 24-20 26-38 22 18 32 38 32 60h164c0-22 10-42 32-60 2 18 12 32 26 38-2-30 12-56 40-78-2 18 4 34 18 44 0-26 12-46 38-60-4 26 2 48 24 56v80H-10Z" fill={EMBER} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M0 720v-44c14-4 22-16 24-30 18 14 24 32 22 50 12-6 20-18 24-34 18 16 26 36 24 58ZM500 720v-44c-14-4-22-16-24-30-18 14-24 32-22 50-12-6-20-18-24-34-18 16-26 36-24 58Z" fill={GOLD} />
    </>
  )
}

/** The full king card face. The crown is a separate layer so the 3D one can replace it. */
export function King(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 500 700" role="img" aria-label="קלף המלך: נדב NadiBuddy עם מלקחיים ושיפוד" {...props}>
      <defs>
        <clipPath id="king-window"><path d="M92 26h348a34 34 0 0 1 34 34v490c-30 0-58 24-58 58v66H60a34 34 0 0 1-34-34V150c36 0 66-28 66-62V26Z" /></clipPath>
        <pattern id="king-dots" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2.4" fill={EMBER} /></pattern>
      </defs>
      <rect width="500" height="700" rx="34" fill={CREAM} />
      <g clipPath="url(#king-window)">
        <rect width="500" height="700" fill={GOLD} />
        <path d={rays} fill="#FF9A2B" />
        <circle cx="250" cy="300" r="250" fill="url(#king-dots)" opacity=".35" />
        <path d="M30 220c40-26 66 14 40 36 40 4 32 54-6 50M470 330c-46-20-64 20-38 40-36 8-24 54 14 46" fill="none" stroke={CREAM} strokeWidth="16" strokeLinecap="round" opacity=".8" />
        <KingFigure />
      </g>
      <path d="M92 26h348a34 34 0 0 1 34 34v490c-30 0-58 24-58 58v66H60a34 34 0 0 1-34-34V150c36 0 66-28 66-62V26Z" fill="none" stroke={INK} strokeWidth="6" />
      <Index />
      <g transform="rotate(180 250 350)"><Index /></g>
    </svg>
  )
}
