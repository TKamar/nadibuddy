import { useMemo } from 'react'
import { cleanName } from '@/lib/names'
import { supabase } from './client'
import { call } from './errors'
import { optimistic, refetch, useTable, type Row } from './store'

export type Member = Row<'members'>

/** A stable shuffle, so the deck's order says nothing about who joined first. */
const weight = (id: string) => { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }

export function useMembers(): Member[] {
  const { rows } = useTable('members')
  return useMemo(() => [...rows].sort((a, b) => weight(a.id) - weight(b.id)), [rows])
}
export function useMemberMap(): Map<string, Member> {
  const { rows } = useTable('members')
  return useMemo(() => new Map(rows.map((m) => [m.id, m])), [rows])
}
/** The member currently driving the groom, if any. */
export function useCrownedDriver(): string | null {
  const party = useTable('party').rows[0], rides = useTable('rides').rows
  return rides.find((r) => r.id === party?.groom_ride_id)?.driver_id ?? null
}

export const updateMember = (id: string, change: Partial<Pick<Member, 'display_name' | 'color' | 'accessory' | 'photo'>>) =>
  optimistic({ members: (rows) => rows.map((m) => (m.id === id ? { ...m, ...change } : m)) }, () => supabase.from('members').update(change).eq('id', id).select('id').single(),
    { quiet: (e) => e.code === '23505' })

/** Adds a card for someone else. The server decides who may. */
export async function addMember(name: string, pin: string) {
  await call(supabase.rpc('add_member', { p_display_name: cleanName(name), p_pin: pin }))
  await refetch('members')
}

export async function removeMember({ id, photo }: Member) {
  const err = await optimistic({ members: (rows) => rows.filter((m) => m.id !== id) }, () => supabase.rpc('remove_member', { p_member_id: id }))
  if (!err && photo) void supabase.storage.from('faces').remove([photo])
  return err
}

export const updateParty = (change: { starts_at?: string | null; location_name?: string | null; location_url?: string | null }) =>
  optimistic({ party: (rows) => rows.map((p) => ({ ...p, ...change })) }, () => supabase.from('party').update(change).eq('id', 1).select('id').single())
