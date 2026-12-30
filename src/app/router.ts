import { useSyncExternalStore } from 'react'

export type Page = 'home' | 'shopping' | 'expenses' | 'gear' | 'rides'
export type Route = { page: Page } | { page: 'join'; code: string; adminCode?: string }

const pages: readonly string[] = ['shopping', 'expenses', 'gear', 'rides']

export function parseHash(hash: string): Route {
  const [first = '', code, adminCode] = hash.replace(/^#\/?/, '').split(/[/?]/)
  if (first === 'join' && code) return adminCode ? { page: 'join', code, adminCode } : { page: 'join', code }
  return { page: pages.includes(first) ? (first as Page) : 'home' }
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useRoute(): Route {
  return parseHash(useSyncExternalStore(subscribe, () => window.location.hash))
}

export const hrefFor = (page: Page) => (page === 'home' ? '#/' : `#/${page}`)

/** Drops invite/admin codes from the address bar and from history. */
export function clearCodesFromUrl() {
  window.history.replaceState(null, '', `${window.location.pathname}#/`)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
