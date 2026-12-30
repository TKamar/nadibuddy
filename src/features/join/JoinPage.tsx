import { useEffect, useRef, useState, type FormEvent } from 'react'
import { clearCodesFromUrl } from '@/app/router'
import { CardBack } from '@/art/CardBack'
import { LockedDoor } from '@/art/Scenes'
import type { AppError } from '@/data/errors'
import { claimCard, claimWithCode, joinAs, listCards, refreshSession, type CardInfo } from '@/data/session'
import { nameKey } from '@/lib/names'
import { Button, Scene } from '@/ui/bits'
import { gsap, prefersCalm, useGSAP } from '@/ui/motion'
import { PersonCard } from '@/ui/PersonCard'
import { Dealing } from '@/ui/states'

/** First visit: the deck shuffles, a face-down card slides out, you write your name on it and it flips. */
export function JoinPage({ code, secondCode, onDone }: { code: string; secondCode?: string; onDone: () => void }) {
  const [cards, setCards] = useState<CardInfo[] | null>(null)
  const [error, setError] = useState<AppError | null>(null)
  const [fatal, setFatal] = useState<AppError | null>(null)
  const [name, setName] = useState('')
  const [taken, setTaken] = useState<CardInfo | null>(null)
  const [busy, setBusy] = useState(false)
  const [mine, setMine] = useState<CardInfo | null>(null)
  const root = useRef<HTMLDivElement>(null)

  const load = async (quietly = false) => {
    if (!quietly) setFatal(null)
    try {
      if (secondCode) {
        const id = await claimWithCode(code, secondCode)
        setMine((await listCards(code)).find((c) => c.id === id) ?? null)
      } else setCards(await listCards(code))
      setFatal(null)
    } catch (e) { setFatal(e as AppError) }
  }
  useEffect(() => { void load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // The sign-in limit frees a place every couple of minutes, so keep knocking while this screen is open.
  const crowded = fatal?.code === 'over_request_rate_limit'
  useEffect(() => {
    if (!crowded) return
    const again = setInterval(() => { if (!document.hidden) void load(true) }, 20_000)
    return () => clearInterval(again)
  }, [crowded]) // eslint-disable-line react-hooks/exhaustive-deps

  const finish = async (id: string, fallback: CardInfo) => {
    const fresh = await listCards(code).catch(() => [] as CardInfo[])
    setMine(fresh.find((c) => c.id === id) ?? { ...fallback, id })
  }
  const attempt = async (run: () => Promise<string>, card: CardInfo) => {
    if (busy) return
    setBusy(true); setError(null)
    try { await finish(await run(), card) } catch (e) {
      const err = e as AppError
      if (err.code === 'name_taken') {
        const list = await listCards(code).catch(() => cards ?? [])
        setCards(list)
        setTaken(list.find((c) => nameKey(c.display_name) === nameKey(card.display_name)) ?? null)
      } else setError(err)
    }
    setBusy(false)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!nameKey(name)) return setError({ code: 'bad_name', message: 'הקלף ריק. איך קוראים לך?', offline: false })
    const existing = cards?.find((c) => nameKey(c.display_name) === nameKey(name))
    if (existing) return setTaken(existing)
    void attempt(() => joinAs(code, name), { id: '', display_name: name.trim(), color: 'gold', accessory: 'none' })
  }
  const claim = (card: CardInfo) => { setTaken(null); void attempt(() => claimCard(code, card.id), card) }
  const enter = async () => { clearCodesFromUrl(); await refreshSession(); onDone() }

  const ready = !!cards || !!mine
  useGSAP(() => {
    if (!ready || prefersCalm()) return
    const deck = gsap.utils.toArray<HTMLElement>('.join-deck > *')
    gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      .fromTo(deck, { x: 0, rotation: 0 }, { x: (i) => (i % 2 ? 90 : -90), rotation: (i) => (i % 2 ? 14 : -14), duration: 0.22, stagger: 0.035 })
      .to(deck, { x: 0, y: (i) => -i * 3, rotation: (i) => (i % 3) * 2 - 2, duration: 0.24, stagger: 0.035 })
      .from('.join-card', { y: -170, rotation: 9, scale: 0.8, duration: 0.5, ease: 'back.out(1.3)' }, '-=0.08')
  }, { scope: root, dependencies: [ready] })
  useGSAP(() => {
    if (!mine) return
    if (prefersCalm()) { gsap.set('.join-flip', { rotationY: 180 }); return }
    gsap.timeline()
      .to('.join-flip', { y: -26, scale: 1.05, duration: 0.2, ease: 'power2.out' })
      .to('.join-flip', { rotationY: 180, duration: 0.65, ease: 'back.out(1.4)' })
      .to('.join-flip', { y: 0, scale: 1, duration: 0.3, ease: 'bounce.out' }, '-=0.15')
  }, { scope: root, dependencies: [mine] })

  if (fatal) return (
    <Scene art={<LockedDoor className="mx-auto w-36" />} title={fatal.offline ? 'אין קליטה ביער' : crowded ? 'יש תור בכניסה' : 'הקישור לא פותח'} body={crowded ? `${fatal.message} הקישור שלך תקין, והדף ממשיך לנסות לבד.` : fatal.message}>
      <Button onClick={() => load()}>לנסות שוב</Button>
    </Scene>
  )
  if (!ready) return <Dealing label="טורפים את החפיסה…" />
  return (
    <div ref={root} className="mx-auto max-w-md pb-10 lg:max-w-4xl lg:pt-6">
      <h1 className="text-center text-[clamp(3.6rem,17vw,6rem)]">{mine ? 'ברוכים הבאים לחפיסה' : 'חסר פה קלף אחד'}</h1>
      <div className="relative mx-auto mt-6 w-60">
        <div className="join-deck absolute inset-x-6 top-0 aspect-[5/7]" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <CardBack key={i} className="absolute inset-0 w-full" />)}</div>
        <div className="join-card relative pt-12 [perspective:1100px]">
          <div className="join-flip relative [transform-style:preserve-3d]">
            <form onSubmit={submit} className="relative aspect-[5/7] [backface-visibility:hidden]" inert={!!mine}>
              <CardBack className="absolute inset-0 w-full" />
              <div className="on-cream absolute inset-x-3 bottom-4 rounded-lg bg-cream p-3 text-ink ring-2 ring-ink">
                <label className="block text-center font-poster text-3xl leading-none font-bold" htmlFor="join-name">מה השם על הקלף?</label>
                <input id="join-name" className="field mt-2 text-center font-semibold" value={name} maxLength={40} autoComplete="given-name" enterKeyHint="go" placeholder="השם שלך"
                  onChange={(e) => { setName(e.target.value); setTaken(null); setError(null) }} aria-describedby="join-error" />
                <button type="submit" className="btn mt-3 w-full" aria-busy={busy}>{busy ? 'רגע, חותמים…' : 'להפוך את הקלף'}</button>
              </div>
            </form>
            <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]" inert={!mine}>{mine && <PersonCard member={mine} />}</div>
          </div>
        </div>
      </div>
      <div id="join-error" aria-live="polite" className="mt-5 text-center text-lg font-semibold text-gold">{error?.message}</div>
      {mine && <div className="mt-6 text-center"><Button className="text-xl" onClick={enter}>יאללה, נכנסים</Button></div>}
      {taken && !mine && (
        <section className="paper on-cream mx-auto mt-2 flex max-w-sm items-center gap-4 p-4">
          <span className="w-20 shrink-0"><PersonCard member={taken} /></span>
          <div><h2 className="text-4xl">זה אתה?</h2><p className="mb-3 leading-tight">השם הזה כבר בחפיסה. אם לא, הוסיפו אות משם המשפחה.</p><Button onClick={() => claim(taken)} busy={busy}>כן, זה הקלף שלי</Button></div>
        </section>
      )}
      {!mine && !!cards?.length && (
        <section className="mt-8">
          <h2 className="text-center text-4xl">כבר הצטרפת? בחר את הקלף שלך</h2>
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {cards.map((c) => <li key={c.id}><button type="button" disabled={busy} className="block w-full transition-transform duration-150 active:scale-[.96]" onClick={() => claim(c)}><PersonCard member={c} /></button></li>)}
          </ul>
        </section>
      )}
    </div>
  )
}
