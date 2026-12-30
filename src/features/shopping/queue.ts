/**
 * Checks waiting to reach the server. Pure logic; the runtime lives in src/data/shopping.ts.
 * Only the final state per item matters, so tapping twice offline sends one update.
 */
export type Pending = { checked: boolean; at: number; by: string; name: string }
export type Queue = Readonly<Record<string, Pending>>

type Checkable = { id: string; checked: boolean; bought_by: string | null; bought_at: string | null; claimed_by: string | null }

export const EMPTY: Queue = {}

export function enqueue(q: Queue, item: { id: string; name: string }, checked: boolean, by: string, now: number): Queue {
  // `at` identifies this exact tap, so it must grow even when two taps share a millisecond
  const at = Math.max(now, (q[item.id]?.at ?? 0) + 1)
  return { ...q, [item.id]: { checked, at, by, name: item.name } }
}

export function drop(q: Queue, ids: Iterable<string>): Queue {
  const gone = new Set(ids)
  return Object.fromEntries(Object.entries(q).filter(([id]) => !gone.has(id)))
}

/** Removes what was sent, but keeps an item that was tapped again while its update was on the way. */
export const settle = (q: Queue, sent: Queue): Queue => drop(q, Object.keys(sent).filter((id) => q[id]?.at === sent[id]!.at))

/** What the list looks like once the waiting checks arrive. Rows that already agree are left alone, so an earlier buyer keeps the credit. */
export function overlay<T extends Checkable>(rows: T[], q: Queue): T[] {
  return rows.map((row) => {
    const p = q[row.id]
    if (!p || p.checked === row.checked) return row
    return p.checked
      ? { ...row, checked: true, bought_by: p.by, bought_at: new Date(p.at).toISOString(), claimed_by: null }
      : { ...row, checked: false, bought_by: null, bought_at: null }
  })
}

export function split(q: Queue): { checked: boolean; ids: string[] }[] {
  return [true, false]
    .map((checked) => ({ checked, ids: Object.keys(q).filter((id) => q[id]!.checked === checked) }))
    .filter((g) => g.ids.length > 0)
}

/** Items the server did not match, meaning somebody deleted them. */
export function missing(q: Queue, matched: Iterable<string>): string[] {
  const found = new Set(matched)
  return Object.keys(q).filter((id) => !found.has(id))
}

export function parse(raw: string | null): Queue {
  try {
    const data: unknown = JSON.parse(raw ?? '{}')
    if (!data || typeof data !== 'object' || Array.isArray(data)) return EMPTY
    return Object.fromEntries(Object.entries(data as Record<string, Partial<Pending> | null>).filter(
      ([, p]) => typeof p?.checked === 'boolean' && typeof p.at === 'number' && typeof p.by === 'string' && typeof p.name === 'string')) as Queue
  } catch { return EMPTY }
}

/** Network trouble, an expired session or a struggling server: keep the check and try again. Anything else is a refusal. */
export const worthRetrying = (status: number) => status === 0 || status === 401 || status === 408 || status === 429 || status >= 500

export const retryDelay = (failures: number) => Math.min(60_000, 3000 * 2 ** Math.max(0, failures - 1))
