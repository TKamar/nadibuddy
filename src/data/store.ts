import { useCallback, useSyncExternalStore } from 'react'
import { toast } from '@/ui/toast'
import { supabase } from './client'
import type { Database } from './database.types'
import { call, toAppError, type AppError } from './errors'

type AllTables = Database['public']['Tables']
export const TABLES = ['members', 'party', 'rides', 'ride_passengers', 'ride_notices', 'shopping_items', 'gear_items', 'expenses', 'expense_participants', 'repayments'] as const
export type TableName = (typeof TABLES)[number]
export type Row<T extends TableName> = AllTables[T]['Row']
export type Status = 'loading' | 'ready' | 'error' | 'offline'
export type TableState<T extends TableName> = { rows: Row<T>[]; status: Status }

type Patch = (rows: never[]) => never[]
type Entry = { server: unknown[]; patches: Set<Patch>; view: TableState<TableName>; status: Status; running: Promise<void> | null; next: Promise<void> | null }

const CACHE = 'nb-cache-v1'
const listeners = new Set<() => void>()
const entries = new Map<TableName, Entry>()

function readCache(): Partial<Record<TableName, unknown[]>> {
  try { return JSON.parse(localStorage.getItem(CACHE) ?? '{}') } catch { return {} }
}
function reset(cached: Partial<Record<TableName, unknown[]>>) {
  for (const t of TABLES) {
    const server = cached[t] ?? [], status: Status = cached[t] ? 'ready' : 'loading'
    entries.set(t, { server, patches: new Set(), status, view: { rows: server as never[], status }, running: null, next: null })
  }
}
reset(readCache())

let saving: ReturnType<typeof setTimeout> | undefined
function publish(t: TableName) {
  const e = entries.get(t)!
  let rows = e.server as never[]
  for (const patch of e.patches) rows = patch(rows)
  e.view = { rows, status: e.status }
  listeners.forEach((l) => l())
  clearTimeout(saving)
  saving = setTimeout(() => {
    try { localStorage.setItem(CACHE, JSON.stringify(Object.fromEntries([...entries].filter(([, x]) => x.status === 'ready').map(([k, x]) => [k, x.server])))) } catch { /* storage full or blocked: only the fast start is lost */ }
  }, 400)
}

/** What each table is sorted by, so that pages never overlap or skip a row. */
const KEYS: Partial<Record<TableName, string[]>> = { expense_participants: ['expense_id', 'member_id'], ride_passengers: ['member_id'], ride_notices: ['member_id'] }
const PAGE = 1000

/** The server silently stops at 1,000 rows, and a cut-off table would mean wrong balances. */
async function everyRow(t: TableName) {
  const all: unknown[] = []
  for (;;) {
    let q = supabase.from(t).select('*')
    for (const key of KEYS[t] ?? ['id']) q = q.order(key as 'id')
    const page = (await call(q.range(all.length, all.length + PAGE - 1))) as unknown[]
    all.push(...page)
    if (page.length < PAGE) return all
  }
}

async function load(t: TableName) {
  const e = entries.get(t)!
  try {
    const rows = await everyRow(t)
    if (entries.get(t) !== e) return
    e.server = rows
    e.status = 'ready'
  } catch (err) {
    // Keep showing what we already have; only an empty table becomes an error screen.
    if (e.status !== 'ready') e.status = (err as AppError).offline ? 'offline' : 'error'
  }
  publish(t)
}

/** Fetches a table. A call made while a fetch is running waits for a fresh one, so results are never older than the call. */
export function refetch(t: TableName): Promise<void> {
  const e = entries.get(t)!
  if (!e.running) {
    e.running = load(t).finally(() => { e.running = null })
    return e.running
  }
  e.next ??= e.running.then(() => { e.next = null; return refetch(t) })
  return e.next
}
export const refetchAll = () => Promise.all(TABLES.map(refetch)).then(() => undefined)

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

export function useTable<T extends TableName>(t: T): TableState<T> & { refetch: () => Promise<void> } {
  const view = useSyncExternalStore(subscribe, () => entries.get(t)!.view) as unknown as TableState<T>
  const again = useCallback(() => refetch(t), [t])
  return { ...view, refetch: again }
}
export const getRows = <T extends TableName>(t: T) => entries.get(t)!.view.rows as unknown as Row<T>[]

/**
 * Shows a change immediately, sends it, then swaps in the server's version.
 * If the server refuses, the change is rolled back and a toast says why. Returns the error, or null on success.
 * `patches` maps table name to a function from old rows to new rows (never mutate).
 */
export async function optimistic(
  patches: { [T in TableName]?: (rows: Row<T>[]) => Row<T>[] },
  request: () => PromiseLike<{ data: unknown; error: unknown }>,
  options: { quiet?: (error: AppError) => boolean } = {},
): Promise<AppError | null> {
  const list = Object.entries(patches) as unknown as [TableName, Patch][]
  // a fresh function per call, so two identical patches are tracked separately
  const wrapped = list.map(([t, p]) => [t, ((rows) => p(rows)) as Patch] as const)
  for (const [t, p] of wrapped) { entries.get(t)!.patches.add(p); publish(t) }
  let error: AppError | null = null
  try { await call(request()) } catch (e) { error = 'offline' in (e as object) ? (e as AppError) : toAppError(e) }
  if (!error) await Promise.all(wrapped.map(([t]) => refetch(t)))
  for (const [t, p] of wrapped) { entries.get(t)!.patches.delete(p); publish(t) }
  if (error) {
    void Promise.all(wrapped.map(([t]) => refetch(t)))
    if (!options.quiet?.(error)) toast(error.message, { tone: 'bad' })
  }
  return error
}

/** Live updates for a signed-in member. Returns a stop function. */
export function startSync() {
  void refetchAll()
  const pending = new Map<TableName, ReturnType<typeof setTimeout>>()
  const signal = (t: TableName) => {
    if (!entries.has(t)) return
    clearTimeout(pending.get(t))
    pending.set(t, setTimeout(() => void refetch(t), 80))
  }
  let joined = false
  let stopped = false
  let channel: ReturnType<typeof supabase.channel> | null = null
  void supabase.realtime.setAuth().then(() => {
    if (stopped) return
    channel = supabase.channel('party', { config: { private: true } })
    channel
      .on('broadcast', { event: 'changed' }, ({ payload }) => signal((payload as { table: TableName }).table))
      .subscribe((status) => {
        if (status !== 'SUBSCRIBED') return
        if (joined) void refetchAll() // the socket was down: catch up on what we missed
        joined = true
      })
  })
  // Phones drop sockets silently, so also catch up on wake and reconnect.
  const wake = () => { if (!document.hidden) void refetchAll() }
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('online', wake)
  window.addEventListener('pageshow', wake)
  return () => {
    document.removeEventListener('visibilitychange', wake)
    window.removeEventListener('online', wake)
    window.removeEventListener('pageshow', wake)
    pending.forEach(clearTimeout)
    stopped = true
    if (channel) void supabase.removeChannel(channel)
  }
}

export function forgetEverything() {
  localStorage.removeItem(CACHE)
  reset({})
  listeners.forEach((l) => l())
}

const onlineSub = (l: () => void) => {
  window.addEventListener('online', l); window.addEventListener('offline', l)
  return () => { window.removeEventListener('online', l); window.removeEventListener('offline', l) }
}
export const useOnline = () => useSyncExternalStore(onlineSub, () => navigator.onLine)
