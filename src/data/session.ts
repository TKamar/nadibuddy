import { useSyncExternalStore } from 'react'
import { cleanName } from '@/lib/names'
import { supabase } from './client'
import { call, type AppError } from './errors'
import { showDeckFaces } from './faces'
import { forgetEverything } from './store'

export type Session =
  | { state: 'checking' }
  | { state: 'outsider' }
  | { state: 'unreachable' }
  | { state: 'member'; memberId: string; extras: boolean }

export type CardInfo = { id: string; display_name: string; color: string; accessory: string; photo?: string | null }

const KEY = 'nb-me-v1'
let session: Session = { state: 'checking' }
const listeners = new Set<() => void>()
const set = (s: Session) => { session = s; listeners.forEach((l) => l()) }

export const useSession = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => session)

/** The signed-in member's id. Only call inside pages, which render for members only. */
export function useMe(): string {
  const s = useSession()
  return s.state === 'member' ? s.memberId : ''
}
/** Whether this device may fix other people's entries. Never show this to anyone or label it. */
export function useExtras(): boolean {
  const s = useSession()
  return s.state === 'member' && s.extras
}

export async function refreshSession() {
  const { data } = await supabase.auth.getSession()
  if (!data.session) { localStorage.removeItem(KEY); return set({ state: 'outsider' }) }
  const saved = localStorage.getItem(KEY)
  if (saved && session.state === 'checking') set(JSON.parse(saved) as Session) // open instantly, verify behind
  try {
    const who = (await call(supabase.rpc('whoami'))) as { member_id: string; is_admin: boolean } | null
    if (!who) { localStorage.removeItem(KEY); forgetEverything(); return set({ state: 'outsider' }) }
    const next: Session = { state: 'member', memberId: who.member_id, extras: who.is_admin }
    localStorage.setItem(KEY, JSON.stringify(next))
    void rememberDoor().catch(() => undefined)
    if (session.state !== 'member' || session.memberId !== next.memberId || session.extras !== next.extras) set(next)
  } catch (e) {
    if (session.state !== 'member') set({ state: (e as AppError).offline ? 'unreachable' : 'outsider' })
  }
}

/** A device that was once inside keeps the way back to the sign-in screen, without needing the link again. */
const DOOR = 'nb-door-v1'
export const knownDoor = () => { try { return localStorage.getItem(DOOR) } catch { return null } }
export const forgetDoor = () => { try { localStorage.removeItem(DOOR) } catch { /* nothing was kept */ } }
async function rememberDoor() {
  const code = await call(supabase.rpc('get_invite_code'))
  if (code) localStorage.setItem(DOOR, code)
}

async function ensureDevice() {
  const { data } = await supabase.auth.getSession()
  if (!data.session) await call(supabase.auth.signInAnonymously())
}

export async function listCards(code: string): Promise<CardInfo[]> {
  const cards = (await call(supabase.rpc('list_deck', { p_invite_code: code }))) as CardInfo[]
  showDeckFaces(cards, code)
  return cards
}

/** These link the device but don't open the app; call refreshSession() when the reveal is done. */
export async function joinAs(code: string, name: string, pin: string): Promise<string> {
  await ensureDevice()
  return (await call(supabase.rpc('join_with_pin', { p_invite_code: code, p_display_name: cleanName(name), p_pin: pin }))) as string
}
export async function claimCard(code: string, memberId: string, pin: string): Promise<string> {
  await ensureDevice()
  const r = (await call(supabase.rpc('claim_with_pin', { p_invite_code: code, p_member_id: memberId, p_pin: pin }))) as { member_id?: string; error?: string; left?: number; minutes?: number }
  if (r.member_id) return r.member_id
  const message = r.error === 'pin_locked' ? `יותר מדי ניסיונות. הקלף נעול ל־${(r.minutes ?? 10) > 90 ? `${Math.ceil(r.minutes! / 60)} שעות` : `${r.minutes ?? 10} דקות`}.`
    : r.left === 1 ? 'הקוד לא נכון. נשאר ניסיון אחד לפני שהקלף ננעל.' : `הקוד לא נכון. נשארו ${r.left} ניסיונות.`
  throw { code: r.error ?? 'wrong_pin', message, offline: false } satisfies AppError
}
/** Sets my own code, or a new one for the given member. */
export async function setPin(pin: string, memberId?: string) {
  await call(supabase.rpc('set_pin', { p_pin: pin, ...(memberId && { p_member_id: memberId }) }))
  if (!memberId) setHasPin(true)
}
/** Whether I have chosen a code; null until known. Only cards from before codes existed lack one. */
let hasPin: boolean | null = null
const setHasPin = (v: boolean | null) => { hasPin = v; listeners.forEach((l) => l()) }
export const useHasPin = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => hasPin)
export const checkHasPin = () => call(supabase.rpc('has_pin')).then((v) => setHasPin(v as boolean), () => undefined)
export async function claimWithCode(code: string, secondCode: string): Promise<string> {
  await ensureDevice()
  return (await call(supabase.rpc('claim_member', { p_invite_code: code, p_admin_code: secondCode }))) as string
}
/** Signs this device out and starts again at the first screen, where any card can be opened with its code. */
export async function signOut() {
  await rememberDoor() // only members may ask for it, so before leaving
  await call(supabase.rpc('leave_card'))
  localStorage.removeItem(KEY)
  localStorage.removeItem('nb-shop-checks-v1') // unsent shopping ticks belong to the card that was here
  forgetEverything()
  window.history.replaceState(null, '', `${window.location.pathname}#/`)
  window.location.reload()
}
