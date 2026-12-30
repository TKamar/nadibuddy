import { readdirSync, readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
export const seedSql = read('../seed.sql')

/** An in-process Postgres with the real migrations and small stand-ins for Supabase's auth and realtime schemas. */
export async function freshDb() {
  const db = new PGlite()
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create schema realtime; create table realtime.messages (extension text); alter table realtime.messages enable row level security;
    create function realtime.topic() returns text language sql stable as $$ select 'party' $$;
    create function realtime.send(jsonb, text, text, boolean) returns void language sql as $$ select $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text); alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated; grant select, insert, delete on storage.objects to authenticated;
    grant usage on schema public, auth to anon, authenticated;`)
  for (const f of readdirSync(new URL('../migrations', import.meta.url)).sort()) await db.exec(read(`../migrations/${f}`))
  await db.exec(`insert into private.party_secrets (invite_code, admin_code_hash)
    values ('test-invite-code-0000000000', encode(sha256('test-second-code'), 'hex'))`)
  return db
}
export const INVITE = 'test-invite-code-0000000000'
export const PIN = '7391'
export const SECOND = 'test-second-code'

let n = 0
/** A signed-in browser. Runs SQL as the authenticated role, exactly like the API does. */
export async function device(db: PGlite, name?: string) {
  const uid = `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`
  await db.query('insert into auth.users values ($1)', [uid])
  const as = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
    (await db.transaction(async (tx) => {
      await tx.query(`select set_config('test.uid', $1, true)`, [uid])
      await tx.exec('set local role authenticated')
      return tx.query<T>(sql, params)
    })).rows
  const id = name ? (await as<{ id: string }>('select public.join_with_pin($1, $2, $3) as id', [INVITE, name, PIN]))[0]!.id : ''
  return { as, id }
}
