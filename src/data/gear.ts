import { supabase } from './client'
import type { AppError } from './errors'
import { optimistic, type Row } from './store'

export type Gear = Row<'gear_items'>
export type GearFields = Pick<Gear, 'owner_id' | 'name' | 'quantity' | 'note' | 'category' | 'icon'>
type Reply = { data: unknown[] | null; error: unknown }

/** Row-level security and filters turn a refused update into "success, no rows", so treat that as an error. */
const expectRow = (request: () => PromiseLike<Reply>, code: string) => async () => {
  const reply = await request()
  return !reply.error && !reply.data?.length ? { data: null, error: { message: code } } : reply
}
const patchRow = (id: string, change: Partial<Gear>) => (rows: Gear[]) => rows.map((g) => (g.id === id ? { ...g, ...change } : g))
const quietOn = (code: string) => ({ quiet: (e: AppError) => e.code === code })

export function addGear(fields: GearFields & { id: string; packed?: boolean }, me: string) {
  const row = { packed: false, ...fields }
  return optimistic(
    { gear_items: (rows) => [...rows.filter((g) => g.id !== row.id), { ...row, added_by: me, created_at: new Date().toISOString() }] },
    () => supabase.from('gear_items').insert(row),
  )
}

/** Resolves to an error with code `already_claimed` when somebody was faster. The caller words that one. */
export const takeGear = (id: string, me: string) => {
  const change = { owner_id: me, packed: false }
  return optimistic({ gear_items: patchRow(id, change) },
    expectRow(() => supabase.from('gear_items').update(change).eq('id', id).is('owner_id', null).select('id'), 'already_claimed'), quietOn('already_claimed'))
}

/** Only applies while the item still belongs to whoever held it when editing began; otherwise the code is `gear_moved`. */
export const updateGear = (item: Gear, change: Partial<GearFields & { packed: boolean }>) =>
  optimistic({ gear_items: patchRow(item.id, change) }, expectRow(() => {
    const q = supabase.from('gear_items').update(change).eq('id', item.id)
    return (item.owner_id ? q.eq('owner_id', item.owner_id) : q.is('owner_id', null)).select('id')
  }, 'gear_moved'), quietOn('gear_moved'))

export const removeGear = (item: Gear) =>
  optimistic({ gear_items: (rows) => rows.filter((g) => g.id !== item.id) }, expectRow(() => {
    const q = supabase.from('gear_items').delete().eq('id', item.id)
    return (item.owner_id ? q.eq('owner_id', item.owner_id) : q.is('owner_id', null)).select('id')
  }, 'gear_moved'), quietOn('gear_moved'))
