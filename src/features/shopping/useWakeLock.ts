import { useEffect, useState } from 'react'

/** Keeps the screen on while `active`. The browser releases the lock when the tab is hidden, so it is taken again on return. */
export function useWakeLock(active: boolean): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null, stopped = false
    const take = async () => {
      if (document.hidden || (lock && !lock.released)) return
      try {
        const got = await navigator.wakeLock.request('screen')
        if (stopped) return void got.release()
        lock = got
        setOn(true)
        got.addEventListener('release', () => setOn(false))
      } catch { /* low battery or not allowed: shopping works, the screen just dims */ }
    }
    void take()
    document.addEventListener('visibilitychange', take)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', take)
      void lock?.release()
      setOn(false)
    }
  }, [active])
  return on
}
