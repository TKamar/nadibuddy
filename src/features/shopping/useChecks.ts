import { useCallback, useEffect, useRef, useState } from 'react'
import { setChecked } from '@/data/shopping'
import { useMe } from '@/data/session'
import { celebrate, warmUp } from './celebrate'
import { colorsOf, type Item } from './list'

const HOLD = 620

/** Checking an item: saved at once, while the row stays put long enough for the stamp to land. */
export function useChecks(items: Item[]) {
  const me = useMe()
  const [held, setHeld] = useState<ReadonlyMap<string, boolean>>(new Map())
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  useEffect(() => { const all = timers.current; return () => all.forEach(clearTimeout) }, [])

  const toggle = useCallback((item: Item, at?: Element | null) => {
    const checked = !item.checked
    setHeld((h) => new Map(h).set(item.id, h.get(item.id) ?? item.checked))
    clearTimeout(timers.current.get(item.id))
    timers.current.set(item.id, setTimeout(() => {
      timers.current.delete(item.id)
      setHeld((h) => { const next = new Map(h); next.delete(item.id); return next })
    }, HOLD))
    setChecked(item, checked, me)
    if (!checked) return
    warmUp()
    if (items.every((i) => i.category !== item.category || i.id === item.id || i.checked)) {
      const r = at?.getBoundingClientRect()
      const from = r ? { x: r.left + r.width / 2, y: r.top } : { x: window.innerWidth / 2, y: window.innerHeight / 2 }
      setTimeout(() => void celebrate(colorsOf(item.category), from), 240)
    }
  }, [items, me])
  return { held, toggle }
}
