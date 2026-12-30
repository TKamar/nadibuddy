import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from './client'
import { toAppError } from './errors'
import { updateMember, type Member } from './members'
import { useTable } from './store'
import { toast } from '@/ui/toast'

/** Photos of members, as local blob URLs by member id. Until one is loaded the drawn face stands in. */
const faces = new Map<string, { path: string; url: string }>()
const wanted = new Map<string, string>()
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
const bucket = () => supabase.storage.from('faces')

function show(id: string, path: string, blob: Blob) {
  const old = faces.get(id)
  faces.set(id, { path, url: URL.createObjectURL(blob) })
  tell()
  if (old) setTimeout(() => URL.revokeObjectURL(old.url), 2000)
}

/** Only reads what is already here, so it is safe before joining. */
export const useFacePhoto = (id: string): string | undefined => useSyncExternalStore(subscribe, () => faces.get(id)?.url)

/** Photos for the join screen, before this device belongs to a member. The invite code is the ticket. */
export function showDeckFaces(cards: { id: string; photo?: string | null }[], code: string) {
  for (const { id, photo } of cards) {
    if (!photo) { if (faces.delete(id)) tell(); continue }
    if (faces.get(id)?.path === photo) continue
    void fetch(`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/authenticated/faces/${photo}`, { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, 'x-invite': code } })
      .then(async (r) => { if (r.ok) show(id, photo, await r.blob()) }, () => undefined) // the drawn face stays
  }
}

/** Keeps the photos in step with the members table. Mount once. */
export function useFaceSync() {
  const { rows } = useTable('members')
  useEffect(() => {
    for (const { id, photo } of rows) {
      if (!photo) { wanted.delete(id); if (faces.delete(id)) tell(); continue }
      if (faces.get(id)?.path === photo || wanted.get(id) === photo) continue
      wanted.set(id, photo)
      void bucket().download(photo).then(({ data }) => {
        if (wanted.get(id) !== photo) return
        wanted.delete(id)
        if (data) show(id, photo, data)
      })
    }
  }, [rows])
}

/** Resolves to true when the new photo is on the card. */
export async function savePhoto(member: Member, blob: Blob): Promise<boolean> {
  const path = `${member.id}/${crypto.randomUUID()}.jpg`
  const { error } = await bucket().upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
  if (error) { toast(toAppError(error).message, { tone: 'bad' }); return false }
  const before = faces.get(member.id)
  show(member.id, path, blob)
  if (await updateMember(member.id, { photo: path })) {
    if (before) { faces.set(member.id, before); tell() }
    void bucket().remove([path])
    return false
  }
  if (member.photo) void bucket().remove([member.photo])
  return true
}
export async function dropPhoto(member: Member): Promise<boolean> {
  if (await updateMember(member.id, { photo: null })) return false
  if (member.photo) void bucket().remove([member.photo])
  return true
}
