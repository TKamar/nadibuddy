import { useSyncExternalStore } from 'react'
import { cleanName } from '@/lib/names'
import { supabase } from './client'
import { call, type AppError } from './errors'
import { forgetEverything } from './store'

export type Session =
  | { state: 'checking' }
  | { state: 'outsider' }
  | { state: 'unreachable' }
  | { state: 'member'; memberId: string; extras: boolean }

export type CardInfo = { id: string; display_name: string; color: string; accessory: string }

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
    if (session.state !== 'member' || session.memberId !== next.memberId || session.extras !== next.extras) set(next)
  } catch (e) {
    if (session.state !== 'member') set({ state: (e as AppError).offline ? 'unreachable' : 'outsider' })
  }
}

async function ensureDevice() {
  const { data } = await supabase.auth.getSession()
  if (!data.session) await call(supabase.auth.signInAnonymously())
}

export const listCards = (code: string) => call(supabase.rpc('list_cards', { p_invite_code: code })) as Promise<CardInfo[]>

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
export const setPin = (pin: string, memberId?: string) => call(supabase.rpc('set_pin', { p_pin: pin, ...(memberId && { p_member_id: memberId }) }))
export async function claimWithCode(code: string, secondCode: string): Promise<string> {
  await ensureDevice()
  return (await call(supabase.rpc('claim_member', { p_invite_code: code, p_admin_code: secondCode }))) as string
}
export async function inviteLink(): Promise<string> {
  const code = await call(supabase.rpc('get_invite_code'))
  return `${window.location.origin}${import.meta.env.BASE_URL}#/join/${code}`
}
