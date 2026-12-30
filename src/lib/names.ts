const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g

/** Same rules as public.clean_name() in the database. */
export const cleanName = (raw: string) => raw.normalize('NFC').replace(INVISIBLE, '').replace(/[\s\u00A0]+/g, ' ').trim()

/** Two names with the same key are the same person. */
export const nameKey = (raw: string) => cleanName(raw).toLowerCase()
