import { useSyncExternalStore } from 'react'

export type Toast = { id: number; text: string; tone: 'good' | 'bad'; action?: { label: string; run: () => void } }
let toasts: Toast[] = []
let n = 0
const listeners = new Set<() => void>()
const emit = (next: Toast[]) => { toasts = next; listeners.forEach((l) => l()) }

export const dismissToast = (id: number) => emit(toasts.filter((t) => t.id !== id))

/** Shows a message. Pass `undo` to offer "ביטול" for six seconds. */
export function toast(text: string, options: { tone?: 'good' | 'bad'; undo?: () => void; action?: Toast['action'] } = {}) {
  const id = ++n
  const action = options.undo ? { label: 'ביטול', run: options.undo } : options.action
  emit([...toasts.slice(-1), { id, text, tone: options.tone ?? 'good', ...(action && { action }) }])
  setTimeout(() => dismissToast(id), action ? 6000 : 3800)
}
export const useToasts = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => toasts)
