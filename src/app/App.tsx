import { Embers } from '@/art/Embers'
import { HomePage } from '@/features/home/HomePage'
import { usePauseWhenHidden } from '@/ui/motion'
import { Nav, PAGES } from './Nav'
import { useRoute } from './router'

export function App() {
  usePauseWhenHidden()
  const { page } = useRoute()
  const current = page === 'join' ? 'home' : page
  return (
    <>
      <div className="night" />
      <Embers />
      <main className="page">
        {current === 'home' ? <HomePage /> : <h1 className="text-8xl">{PAGES.find((p) => p.page === current)?.label}</h1>}
      </main>
      <Nav current={current} />
    </>
  )
}
