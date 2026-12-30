import { useMemo, useRef, useState } from 'react'
import { Button } from '@/ui/bits'
import type { GearFields } from '@/data/gear'
import { CATEGORIES, SUGGESTIONS } from './catalog'
import { covers, guess } from './guess'
import { GearIcon } from './icons'

type Props = { names: string[]; me: string; onAdd: (fields: GearFields, from: Element | null) => Promise<boolean> }

/** One line in, one card out. The little card previews the picture while typing, then flies off to where it belongs. */
export function Composer({ names, me, onAdd }: Props) {
  const [name, setName] = useState(''), [quantity, setQuantity] = useState(''), [missing, setMissing] = useState(false)
  const card = useRef<HTMLSpanElement>(null), input = useRef<HTMLInputElement>(null)
  const { icon, category } = guess(name)
  const ideas = useMemo(() => SUGGESTIONS.filter((s) => !covers(names, s)), [names])

  const add = async (owner: string | null) => {
    const clean = name.trim()
    if (!clean) { setMissing(true); input.current?.focus(); return }
    const typed = { name, quantity }
    const sent = onAdd({ owner_id: owner, name: clean, quantity: quantity.trim(), note: '', category, icon }, card.current)
    setName(''); setQuantity('')
    // give the words back if the server never got them, unless something new was typed meanwhile
    if (!(await sent)) { setName((n) => n || typed.name); setQuantity((q) => q || typed.quantity) }
  }
  return (
    <form className="paper grain gear-composer" onSubmit={(e) => { e.preventDefault(); void add(me) }}>
      <div className="gear-inputs">
        <span ref={card} className="paper gear-preview" style={{ '--tint': CATEGORIES[category].tint } as React.CSSProperties}><span className="gear-art"><GearIcon id={icon} /></span></span>
        <label className="min-w-0 flex-1"><span className="sr-only">מה מביאים?</span>
          <input ref={input} className="field" value={name} maxLength={120} placeholder="רמקול, קרח, גיטרה" enterKeyHint="done" autoComplete="off" aria-invalid={missing} aria-describedby={missing ? 'gear-missing' : undefined} onChange={(e) => { setName(e.target.value); setMissing(false) }} /></label>
        <label className="w-[4.6rem] shrink-0"><span className="sr-only">כמה?</span>
          <input className="field text-center" value={quantity} maxLength={60} placeholder="כמה?" enterKeyHint="done" autoComplete="off" onChange={(e) => setQuantity(e.target.value)} /></label>
      </div>
      {missing && <p id="gear-missing" role="alert" className="mt-2 font-semibold text-crimson-deep">קודם כותבים מה, ואז מתחייבים.</p>}
      {ideas.length > 0 && (
        <ul className="gear-ideas" aria-label="רעיונות מהירים">
          {ideas.map((s) => <li key={s}><button type="button" aria-pressed={name === s} onClick={() => { setName(s); setMissing(false) }}><GearIcon id={guess(s).icon} />{s}</button></li>)}
        </ul>
      )}
      <div className="gear-send">
        <Button type="submit">אני מביא</Button>
        <Button tone="cream" onClick={() => add(null)}>חסר לנו, מי מביא?</Button>
      </div>
    </form>
  )
}
