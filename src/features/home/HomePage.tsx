import { Countdown } from './Countdown'
import { Hero } from './Hero'

export function HomePage() {
  return (
    <>
      <Hero />
      <div className="mt-10 lg:max-w-xl"><Countdown startsAt={null} /></div>
    </>
  )
}
