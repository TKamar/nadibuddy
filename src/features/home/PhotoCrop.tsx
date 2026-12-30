import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Button } from '@/ui/bits'

const BOX = 248, OUT = 480, STEP = 12
type View = { zoom: number; x: number; y: number }

/** Drag and zoom a photo inside a square. Redrawing it also strips the location and other hidden data from the file. */
export function PhotoCrop({ file, onDone, onCancel }: { file: File; onDone: (blob: Blob) => Promise<void>; onCancel: () => void }) {
  const img = useRef<HTMLImageElement>(null), drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  const [src, setSrc] = useState('')
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 })
  const [failed, setFailed] = useState(false)
  useEffect(() => { const url = URL.createObjectURL(file); setSrc(url); return () => URL.revokeObjectURL(url) }, [file])

  const base = size ? BOX / Math.min(size.w, size.h) : 1
  const place = (v: View, s = size!): View => {
    const k = (BOX / Math.min(s.w, s.h)) * v.zoom
    return { zoom: v.zoom, x: Math.min(0, Math.max(BOX - s.w * k, v.x)), y: Math.min(0, Math.max(BOX - s.h * k, v.y)) }
  }
  const loaded = () => {
    const s = { w: img.current!.naturalWidth, h: img.current!.naturalHeight }, k = BOX / Math.min(s.w, s.h)
    if (!s.w || !s.h) return setFailed(true)
    setSize(s)
    setView(place({ zoom: 1, x: (BOX - s.w * k) / 2, y: (BOX - s.h * k) * 0.3 }, s)) // faces are usually in the upper part
  }
  const zoomTo = (zoom: number) => setView((v) => { const r = zoom / v.zoom, mid = BOX / 2; return place({ zoom, x: mid - (mid - v.x) * r, y: mid - (mid - v.y) * r }) })
  const down = (e: PointerEvent<HTMLDivElement>) => { if (!size) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, x: view.x, y: view.y } }
  const move = (e: PointerEvent) => { const d = drag.current; if (d) setView((v) => place({ ...v, x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py })) }
  const up = () => { drag.current = null }
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key]
    if (!by || !size) return
    e.preventDefault(); setView((v) => place({ ...v, x: v.x + by[0]!, y: v.y + by[1]! }))
  }
  const use = async () => {
    const canvas = document.createElement('canvas'), k = base * view.zoom
    canvas.width = canvas.height = OUT
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#FFF6E5'; ctx.fillRect(0, 0, OUT, OUT)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img.current!, -view.x / k, -view.y / k, BOX / k, BOX / k, 0, 0, OUT, OUT)
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.86))
    if (blob) await onDone(blob); else setFailed(true)
  }

  if (failed) return <div className="py-6 text-center"><p className="mb-4 text-lg">הדפדפן לא מצליח לפתוח את הקובץ הזה. נסו תמונה אחרת, או צילום מסך שלה.</p><Button onClick={onCancel}>לבחור אחרת</Button></div>
  return (
    <div className="pb-2 text-center">
      <p className="mb-3 text-lg">גוררים וממקמים את הפרצוף במרכז</p>
      <div role="group" tabIndex={0} aria-label="מיקום התמונה. אפשר להזיז גם עם החצים" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}
        className="relative mx-auto cursor-grab touch-none overflow-hidden rounded-2xl bg-ink/10 ring-3 ring-ink select-none active:cursor-grabbing" style={{ width: BOX, height: BOX }} dir="ltr">
        {src && <img ref={img} src={src} alt="" draggable={false} onLoad={loaded} onError={() => setFailed(true)} className="absolute top-0 left-0 max-w-none origin-top-left"
          style={{ width: size ? size.w * base : BOX, transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`, opacity: size ? 1 : 0 }} />}
      </div>
      <label className="mx-auto mt-4 flex max-w-xs items-center gap-3 font-semibold">זום
        <input type="range" min="1" max="4" step="0.01" value={view.zoom} disabled={!size} onChange={(e) => zoomTo(Number(e.target.value))} className="h-11 flex-1 accent-crimson-deep" /></label>
      <div className="mt-3 flex flex-wrap gap-3"><Button className="flex-1" onClick={use}>לשים על הקלף</Button><Button tone="cream" onClick={onCancel}>ביטול</Button></div>
    </div>
  )
}
