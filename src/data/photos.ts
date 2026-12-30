import { useEffect, useState } from 'react'
import { supabase } from './client'

let cached: Promise<string[]> | null = null
async function fetchPhotos(): Promise<string[]> {
  const bucket = supabase.storage.from('groom')
  const { data, error } = await bucket.list('', { sortBy: { column: 'name', order: 'asc' } })
  if (error) throw error
  const blobs = await Promise.all((data ?? []).filter((f) => f.name.endsWith('.webp')).map((f) => bucket.download(f.name)))
  return blobs.flatMap((b) => (b.data ? [URL.createObjectURL(b.data)] : []))
}

/** Real photos of the groom, from the private bucket. Empty until loaded; the illustration stands in. */
export function useGroomPhotos(): string[] {
  const [photos, setPhotos] = useState<string[]>([])
  useEffect(() => {
    let on = true
    cached ??= fetchPhotos().catch(() => { cached = null; return [] })
    void cached.then((p) => { if (on) setPhotos(p) })
    return () => { on = false }
  }, [])
  return photos
}
