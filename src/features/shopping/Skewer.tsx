import { useId } from 'react'
import { INK } from '@/art/Part'
import { colorsOf, symbolOf, type Group } from './list'

/** Meat, onion, pepper, tomato, mushroom: outlines on a 60x64 grid. */
const PIECES = [
  'M12 8c12-6 28-5 38 1 6 12 6 34 0 46-10 6-27 6-38 0C5 43 6 20 12 8Z',
  'M16 5c10-4 20-4 29 0 11 14 11 40 0 54-9 4-19 4-29 0C5 45 5 19 16 5Z',
  'M9 14c8-9 14-3 21-5 8-2 15-4 21 5 5 12 3 32-5 42-8 5-24 5-33 0C5 46 4 26 9 14Z',
  'M30 6c16 0 25 11 25 26S46 58 30 58 5 47 5 32 14 6 30 6Z',
]

function Piece({ i, share, category }: { i: number; share: number; category: string }) {
  const clip = useId(), d = PIECES[i % PIECES.length]!, [main, accent] = colorsOf(category)
  return (
    <svg viewBox="0 0 60 64" aria-hidden="true" className="w-full max-w-20">
      <clipPath id={clip}><path d={d} /></clipPath>
      <path d={d} fill="#3A2F5E" transform="translate(-2.5 2.5)" />
      <path d={d} fill={main} opacity=".38" transform="translate(-2.5 2.5)" />
      <g clipPath={`url(#${clip})`}>
        <rect className="shopping-fill" width="60" height="64" fill={main} style={{ transform: `scaleY(${share})` }} />
        <g className="shopping-char" stroke={INK} strokeWidth="5" opacity={share === 1 ? 0.75 : 0}><path d="m8 26 26-26M12 48l40-40M28 60l28-28" /></g>
        <path d="M14 20c2-6 6-8 10-9" fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" opacity={share ? 1 : 0.25} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
    </svg>
  )
}

/** The progress bar: one piece per category, cooked from the bottom up. Tapping a piece jumps to its receipt. */
export function Skewer({ groups, onPick }: { groups: Group[]; onPick: (category: string) => void }) {
  return (
    <div className="shopping-skewer">
      <svg className="shopping-rod" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 26 6h374v8H26L0 10Z" fill="#E9EEF8" stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
      <svg className="shopping-handle" viewBox="0 0 24 40" aria-hidden="true"><path d="M2 20a10 14 0 1 1 20 0 10 14 0 1 1-20 0Z" fill="none" stroke="#E9EEF8" strokeWidth="5" /></svg>
      <ul>
        {groups.map((g, i) => (
          <li key={g.category}>
            <button type="button" onClick={() => onPick(g.category)} aria-label={`לקפוץ אל ${g.category}: ${g.done} מתוך ${g.all.length} נקנו`}>
              <Piece i={i} share={g.done / g.all.length} category={g.category} />
              <span aria-hidden="true">{symbolOf(g.category)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
