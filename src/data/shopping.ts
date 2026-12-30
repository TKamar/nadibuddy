import { useMemo, useSyncExternalStore } from 'react'
import { drop, EMPTY, enqueue, missing, overlay, parse, retryDelay, settle, split, worthRetrying, type Queue } from '@/features/shopping/queue'
import { nextSort, type Item } from '@/features/shopping/list'
import { cleanName } from '@/lib/names'
import { toast } from '@/ui/toast'
import { supabase } from './client'
import { toAppError, type AppError } from './errors'
import { getRows, optimistic, refetch, useTable } from './store'

// ---------- the queue of checks ----------
const KEY = 'nb-shop-checks-v1'
type QueueState = { queue: Queue; stuck: boolean }
const read = () => { try { return parse(localStorage.getItem(KEY)) } catch { return EMPTY } }
let state: QueueState = { queue: read(), stuck: false }
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

function set(next: Partial<QueueState>, save = true) {
  state = { ...state, ...next }
  if (save) try { localStorage.setItem(KEY, JSON.stringify(state.queue)) } catch { /* private mode: the queue lives until the tab closes */ }
  listeners.forEach((l) => l())
}

let sending: Promise<void> | null = null
let retry: ReturnType<typeof setTimeout> | undefined
let failures = 0

function flush(): Promise<void> {
  if (!sending) sending = send().finally(() => { sending = null })
  return sending
}

async function send() {
  clearTimeout(retry)
  while (Object.keys(state.queue).length) {
    const batch = state.queue
    const arrived: string[] = [], refused: string[] = []
    let trouble = !navigator.onLine
    if (!trouble) await Promise.all(split(batch).map(async ({ checked, ids }) => {
      let status = 0, error: unknown = null, data: { id: string }[] | null = null
      try {
        ({ status, error, data } = await supabase.from('shopping_items').update({ checked }).in('id', ids).select('id').abortSignal(AbortSignal.timeout(12_000)))
      } catch (e) { error = e }
      if (!error) arrived.push(...ids.filter((id) => data?.some((r) => r.id === id)))
      else if (worthRetrying(status)) trouble = true
      else { refused.push(...ids); toast(toAppError(error).message, { tone: 'bad' }) }
      if (!error) {
        const gone = missing(Object.fromEntries(ids.map((id) => [id, batch[id]!])), arrived)
        if (gone.length) {
          refused.push(...gone)
          const names = gone.map((id) => batch[id]!.name).join(', ')
          toast(gone.length === 1 ? `בינתיים מישהו הוריד את "${names}" מהרשימה, אז הסימון שלך ירד איתו.` : `בינתיים ירדו מהרשימה: ${names}. הסימונים שלהם ירדו איתם.`)
        }
      }
    }))
    if (arrived.length || refused.length) {
      // Keep showing our version until the fresh list is really here, otherwise a drop right now would un-stamp the row.
      const before = getRows('shopping_items')
      await refetch('shopping_items')
      const fresh = getRows('shopping_items') !== before
      const finished = fresh ? [...arrived, ...refused] : refused
      if (!fresh) trouble = true
      set({ queue: settle(state.queue, Object.fromEntries(finished.map((id) => [id, batch[id]!]))) })
    }
    if (trouble) {
      failures++
      set({ stuck: true }, false)
      if (navigator.onLine) retry = setTimeout(() => void flush(), retryDelay(failures))
      return
    }
  }
  failures = 0
  if (state.stuck) set({ stuck: false }, false)
}

let users = 0
let stopListening = () => {}
/**
 * Sends waiting checks on start, on reconnect and on wake. Safe to call from several places.
 * Returns a stop function.
 */
export function startCheckQueue(): () => void {
  if (users++ === 0) {
    const wake = () => { if (!document.hidden) void flush() }
    const otherTab = (e: StorageEvent) => { if (e.key === KEY) { set({ queue: read() }, false) } }
    window.addEventListener('online', wake)
    window.addEventListener('pageshow', wake)
    window.addEventListener('storage', otherTab)
    document.addEventListener('visibilitychange', wake)
    stopListening = () => {
      window.removeEventListener('online', wake)
      window.removeEventListener('pageshow', wake)
      window.removeEventListener('storage', otherTab)
      document.removeEventListener('visibilitychange', wake)
      clearTimeout(retry)
    }
    void flush()
  }
  let stopped = false
  return () => { if (!stopped) { stopped = true; if (--users === 0) stopListening() } }
}

/** The list including checks that have not reached the server yet. */
export function useShoppingItems() {
  const { rows, status, refetch: again } = useTable('shopping_items')
  const { queue, stuck } = useSyncExternalStore(subscribe, () => state)
  const items = useMemo(() => overlay(rows, queue), [rows, queue])
  return { items, status, refetch: again, queue, stuck }
}

export function setChecked(item: Item, checked: boolean, me: string) {
  set({ queue: enqueue(state.queue, item, checked, me, Date.now()) })
  void flush()
}

// ---------- everything else needs reception ----------
type Result = { data: unknown; error: unknown }
const table = () => supabase.from('shopping_items')
const patchOne = (id: string, change: Partial<Item>) => (rows: Item[]) => rows.map((i) => (i.id === id ? { ...i, ...change } : i))
const without = (id: string) => (rows: Item[]) => rows.filter((i) => i.id !== id)
const isGone = (e: AppError) => e.code === 'PGRST116' // the update matched no row

export async function addItem(input: { name: string; category: string }, me: string): Promise<AppError | null> {
  const row = { id: crypto.randomUUID(), category: input.category, name: cleanName(input.name), sort: nextSort(getRows('shopping_items')) }
  const full: Item = { ...row, quantity: '', note: '', optional: false, checked: false, bought_by: null, bought_at: null, claimed_by: null, added_by: me, created_at: new Date().toISOString() }
  return optimistic({ shopping_items: (rows) => [...without(row.id)(rows), full] }, () => table().insert(row))
}

export type Edit = Partial<Pick<Item, 'name' | 'quantity' | 'note' | 'optional' | 'category'>>
export async function editItem(id: string, change: Edit): Promise<AppError | null> {
  const error = await optimistic({ shopping_items: patchOne(id, change) }, () => table().update(change).eq('id', id).select('id').single(), { quiet: isGone })
  if (error && isGone(error)) toast('מישהו כבר הוריד את זה מהרשימה.', { tone: 'bad' })
  return error
}

export async function setClaim(id: string, me: string | null): Promise<AppError | null> {
  const error = await optimistic({ shopping_items: patchOne(id, { claimed_by: me }) },
    () => table().update({ claimed_by: me }).eq('id', id).eq('checked', false).select('id').single(), { quiet: isGone })
  if (error && isGone(error)) toast('מאוחר מדי: זה כבר נקנה או ירד מהרשימה.', { tone: 'bad' })
  return error
}

/** Puts a deleted item back, as close to how it was as the server allows. */
async function reinsert(item: Item, me: string): Promise<Result> {
  const { id, category, name, quantity, note, optional, sort } = item
  const added = await table().insert({ id, category, name, quantity, note, optional, sort })
  if (added.error) return added
  if (item.checked) return table().update({ checked: true }).eq('id', id)
  if (item.claimed_by === me) return table().update({ claimed_by: me }).eq('id', id)
  return added
}
const putBack = (item: Item) => (rows: Item[]) => [...without(item.id)(rows), item]

export async function deleteItem(item: Item, me: string): Promise<void> {
  set({ queue: drop(state.queue, [item.id]) })
  const deleting = optimistic({ shopping_items: without(item.id) }, () => table().delete().eq('id', item.id))
  toast(`"${item.name}" ירד מהרשימה.`, {
    undo: () => void deleting.then((error) => error ? undefined : optimistic({ shopping_items: putBack(item) }, () => reinsert(item, me))),
  })
  await deleting
}

/** Moves an item to my gear. The gear row reuses the item's id, so trying again can never create a second one. */
export async function haveAtHome(item: Item, me: string): Promise<void> {
  const gear = { id: item.id, owner_id: me, name: item.name, quantity: item.quantity, note: item.note, category: /🔥|מנגל/u.test(item.category) ? 'grill' : 'other', icon: 'box' }
  let lateBy = false
  const error = await optimistic({
    shopping_items: without(item.id),
    gear_items: (rows) => [...rows.filter((g) => g.id !== item.id), { ...gear, packed: false, added_by: me, created_at: new Date().toISOString() }],
  }, async () => {
    const added = await supabase.from('gear_items').upsert(gear, { onConflict: 'id', ignoreDuplicates: true })
    if (added.error) return added
    const removed = await table().delete().eq('id', item.id).select('id')
    lateBy = !removed.error && !removed.data.length
    return removed
  })
  if (error) return
  set({ queue: drop(state.queue, [item.id]) })
  if (lateBy) return toast('מישהו הקדים אותך והוריד את זה מהרשימה.')
  toast(`"${item.name}" עבר לציוד שלך. עכשיו רק לא לשכוח בבית.`, {
    undo: () => void optimistic({ shopping_items: putBack(item), gear_items: (rows) => rows.filter((g) => g.id !== item.id) }, async () => {
      const back = await reinsert(item, me)
      return back.error ? back : supabase.from('gear_items').delete().eq('id', item.id)
    }),
  })
}
