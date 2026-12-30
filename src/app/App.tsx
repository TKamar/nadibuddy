import { lazy, Suspense, useEffect, useState } from 'react'
import { Embers } from '@/art/Embers'
import { startCheckQueue } from '@/data/shopping'
import { useFaceSync } from '@/data/faces'
import { startSync, useTable } from '@/data/store'
import { knownDoor, refreshSession, useSession } from '@/data/session'
import { HomePage } from '@/features/home/HomePage'
import { JoinPage } from '@/features/join/JoinPage'
import { LockedPage, UnreachablePage } from '@/features/join/LockedPage'
import { ConfirmHost } from '@/ui/confirm'
import { usePauseWhenHidden } from '@/ui/motion'
import { Dealing, Gate, OfflineBar } from '@/ui/states'
import { Toaster } from '@/ui/Toaster'
import { Nav } from './Nav'
import { clearCodesFromUrl, useRoute, type Page } from './router'

const pages = {
  home: HomePage,
  shopping: lazy(() => import('@/features/shopping/ShoppingPage').then((m) => ({ default: m.ShoppingPage }))),
  expenses: lazy(() => import('@/features/expenses/ExpensesPage').then((m) => ({ default: m.ExpensesPage }))),
  gear: lazy(() => import('@/features/gear/GearPage').then((m) => ({ default: m.GearPage }))),
  rides: lazy(() => import('@/features/rides/RidesPage').then((m) => ({ default: m.RidesPage }))),
}

function MemberApp({ page }: { page: Page }) {
  const members = useTable('members')
  useEffect(startSync, [])
  useEffect(startCheckQueue, [])
  useFaceSync()
  useEffect(() => { window.scrollTo(0, 0) }, [page])
  const Current = pages[page]
  return (
    <>
      <OfflineBar />
      <main className="page"><Gate of={[members.status]} retry={members.refetch}><Suspense fallback={<Dealing />}><Current /></Suspense></Gate></main>
      <Nav current={page} />
    </>
  )
}

export function App() {
  usePauseWhenHidden()
  const route = useRoute(), session = useSession()
  // Keeps the reveal on screen even though the codes have left the address bar.
  const [invite, setInvite] = useState(route.page === 'join' ? route : null)
  useEffect(() => { void refreshSession() }, [])
  useEffect(() => { if (route.page === 'join') setInvite(route) }, [route.page === 'join' && route.code + (route.adminCode ?? '')]) // eslint-disable-line react-hooks/exhaustive-deps
  const [door] = useState(knownDoor)
  const alreadyIn = session.state === 'member' && !!invite && !invite.adminCode
  useEffect(() => { if (alreadyIn) { setInvite(null); clearCodesFromUrl() } }, [alreadyIn])

  let content
  if (session.state === 'checking') content = <main className="page"><Dealing /></main>
  else if (invite && !alreadyIn) content = <main className="page"><JoinPage code={invite.code} {...(invite.adminCode && { secondCode: invite.adminCode })} onDone={() => setInvite(null)} /></main>
  else if (session.state === 'member') content = <MemberApp page={route.page === 'join' ? 'home' : route.page} />
  else content = <main className="page">{session.state === 'unreachable' ? <UnreachablePage /> : door ? <JoinPage code={door} onDone={() => undefined} /> : <LockedPage />}</main>
  return <><div className="night" /><Embers />{content}<ConfirmHost /><Toaster /></>
}
