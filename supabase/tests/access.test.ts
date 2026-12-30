import type { PGlite } from '@electric-sql/pglite'
import { beforeAll, describe, expect, test } from 'vitest'
import { DIFFERENT_NAME, SAME_NAME } from '../../src/lib/names.cases'
import { device, freshDb, INVITE, PIN, SECOND, seedSql } from './db'

let db: PGlite
beforeAll(async () => { db = await freshDb() }, 60_000)

const TABLES = ['members', 'party', 'rides', 'ride_passengers', 'ride_notices', 'shopping_items', 'gear_items', 'expenses', 'expense_participants', 'repayments', 'member_devices']

test('the seed is complete and safe to run twice', async () => {
  for (let i = 0; i < 2; i++) {
    await db.exec(seedSql)
    expect((await db.query('select count(*)::int n, count(distinct category)::int c from public.shopping_items')).rows).toEqual([{ n: 67, c: 7 }])
  }
})

test.each(SAME_NAME)('SQL: %j is %j', async (a, b) => {
  expect((await db.query('select lower(public.clean_name($1)) = lower(public.clean_name($2)) same', [a, b])).rows).toEqual([{ same: true }])
})
test.each(DIFFERENT_NAME)('SQL: %j is not %j', async (a, b) => {
  expect((await db.query('select lower(public.clean_name($1)) = lower(public.clean_name($2)) same', [a, b])).rows).toEqual([{ same: false }])
})

const open = async (d: Awaited<ReturnType<typeof device>>, card: string, pin: string) =>
  (await d.as<{ r: Record<string, unknown> }>('select public.claim_with_pin($1, $2, $3) r', [INVITE, card, pin]))[0]!.r

describe('personal codes', () => {
  test('guessing locks the card, longer each time, and the right code opens it afterwards', async () => {
    const owner = await device(db, 'Pin owner'), thief = await device(db)
    for (const left of [4, 3, 2, 1]) expect(await open(thief, owner.id, '5555')).toEqual({ error: 'wrong_pin', left })
    expect(await open(thief, owner.id, '5555')).toEqual({ error: 'pin_locked', minutes: 10 })
    expect(await open(thief, owner.id, PIN)).toMatchObject({ error: 'pin_locked' }) // the right code waits too
    expect(await thief.as('select public.whoami() w')).toEqual([{ w: null }])
    await db.query("update private.member_pins set locked_until = now() - interval '1 second' where member_id = $1", [owner.id])
    for (let i = 0; i < 4; i++) await open(thief, owner.id, '5555')
    expect(await open(thief, owner.id, '5555')).toEqual({ error: 'pin_locked', minutes: 20 })
    await db.query('update private.member_pins set locked_until = null where member_id = $1', [owner.id])
    expect(await open(await device(db), owner.id, PIN)).toEqual({ member_id: owner.id })
  })
  test('only the owner changes a code, and it must be a sensible one', async () => {
    const a = await device(db, 'Pin A'), b = await device(db, 'Pin B')
    await expect(b.as('select public.set_pin($1, $2)', ['8642', a.id])).rejects.toThrow('not_allowed')
    for (const pin of ['123', 'abcd', '12345', '١٢٣٤']) await expect(a.as('select public.set_pin($1)', [pin])).rejects.toThrow('bad_pin')
    for (const pin of ['1234', '0000']) await expect(a.as('select public.set_pin($1)', [pin])).rejects.toThrow('weak_pin')
    await a.as('select public.set_pin($1)', ['8642'])
    expect(await open(await device(db), a.id, PIN)).toMatchObject({ error: 'wrong_pin' })
    expect(await open(await device(db), a.id, '8642')).toEqual({ member_id: a.id })
    await expect(b.as('select * from private.member_pins')).rejects.toThrow(/permission denied/)
  })
  test('the old ways in without a code are closed', async () => {
    const a = await device(db, 'Pin C'), other = await device(db)
    await expect(other.as('select public.join_party($1, $2)', [INVITE, 'Sneaky'])).rejects.toThrow(/permission denied/)
    await expect(other.as('select public.claim_member($1, $2)', [INVITE, a.id])).rejects.toThrow('bad_invite')
  })
})

test('cards can be added for others, but not by just anyone', async () => {
  const boss = await device(db, 'Adder'), a = await device(db, 'Not adder')
  await db.query('insert into private.admins values ($1)', [boss.id])
  await expect(a.as('select public.add_member($1, $2)', ['New one', PIN])).rejects.toThrow('not_allowed')
  const [row] = await boss.as<{ id: string }>('select public.add_member($1, $2) id', ['New one', PIN])
  await expect(boss.as('select public.add_member($1, $2)', [' new  ONE ', PIN])).rejects.toThrow('name_taken')
  await expect(boss.as('select public.add_member($1, $2)', ['NadiBuddy', PIN])).rejects.toThrow('groom_name')
  await expect(boss.as('select public.add_member($1, $2)', ['Weak', '1234'])).rejects.toThrow('weak_pin')
  expect(await open(await device(db), row!.id, PIN)).toEqual({ member_id: row!.id })
  await db.query('delete from private.admins where member_id = $1', [boss.id])
})

test('the join screen shows photos to invite holders only', async () => {
  const a = await device(db, 'Photo owner'), stranger = await device(db), path = `${a.id}/00000000-0000-4000-8000-00000000abcd.jpg`
  await a.as("insert into storage.objects (bucket_id, name) values ('faces', $1)", [path])
  await a.as('update public.members set photo = $1 where id = $2', [path, a.id])
  const seen = async (headers: string) => {
    await db.query("select set_config('request.headers', $1, false)", [headers])
    try { return (await stranger.as("select name from storage.objects where bucket_id = 'faces' and name = $1", [path])).length } finally { await db.query("select set_config('request.headers', '', false)") }
  }
  expect([await seen(''), await seen('{}'), await seen('{"x-invite":"nope"}'), await seen(JSON.stringify({ 'x-invite': INVITE }))]).toEqual([0, 0, 0, 1])
  expect(await stranger.as('select photo from public.list_deck($1) where id = $2', [INVITE, a.id])).toEqual([{ photo: path }])
  await expect(stranger.as('select * from public.list_deck($1)', ['nope'])).rejects.toThrow('bad_invite')
  await db.query('delete from storage.objects where name = $1', [path])
})

test('signing out unlinks this device only, and it can open another card', async () => {
  const a = await device(db, 'Out A'), b = await device(db, 'Out B'), phone2 = await device(db)
  await open(phone2, a.id, PIN)
  await a.as('select public.leave_card()')
  expect(await a.as('select public.whoami() w')).toEqual([{ w: null }])
  expect(await a.as('select * from public.members')).toEqual([])
  expect(await phone2.as('select public.whoami() w')).toEqual([{ w: { member_id: a.id, is_admin: false } }])
  expect(await open(a, b.id, PIN)).toEqual({ member_id: b.id })
})

describe('joining', () => {
  test('outsiders see nothing', async () => {
    const outsider = await device(db)
    for (const t of TABLES) expect(await outsider.as(`select * from public.${t}`), t).toEqual([])
    await expect(outsider.as('select * from public.list_cards($1)', ['nope'])).rejects.toThrow('bad_invite')
    await expect(outsider.as('select public.join_with_pin($1, $2, $3)', ['nope', 'x', PIN])).rejects.toThrow('bad_invite')
    await expect(outsider.as('select public.get_invite_code()')).rejects.toThrow('not_a_member')
    await expect(outsider.as('select * from private.admins')).rejects.toThrow(/permission denied/)
    await expect(outsider.as('select private.lock_ride(null)')).rejects.toThrow(/permission denied/)
  })
  test('one name is one member', async () => {
    const dani = await device(db, 'דני כהן')
    await expect(device(db, '  דני   כהן\u200F')).rejects.toThrow('name_taken')
    const phone2 = await device(db)
    expect(await open(phone2, dani.id, PIN)).toEqual({ member_id: dani.id })
    expect(await phone2.as('select public.whoami() w')).toEqual([{ w: { member_id: dani.id, is_admin: false } }])
    expect(await dani.as('select public.join_with_pin($1, $2, $3) id', [INVITE, 'someone else', PIN])).toEqual([{ id: dani.id }])
  })
  test('the groom cannot join', async () => {
    await expect(device(db, 'נדב  nadibuddy')).rejects.toThrow('groom_name')
  })
  test('every card opens with its personal code, and keeps what it can do', async () => {
    const boss = await device(db, 'Protected')
    await db.query('insert into private.admins values ($1)', [boss.id])
    const other = await device(db)
    expect(await boss.as('select public.has_pin() h')).toEqual([{ h: true }])
    await db.query('delete from private.member_pins where member_id = $1', [boss.id])
    expect(await boss.as('select public.has_pin() h')).toEqual([{ h: false }])
    expect(await open(other, boss.id, PIN)).toEqual({ error: 'wrong_pin', left: 4 }) // no code chosen yet
    expect(await boss.as('select public.has_pin() h')).toEqual([{ h: false }])
    await boss.as('select public.set_pin($1)', ['8642'])
    const second = await device(db)
    expect(await open(second, boss.id, '8642')).toEqual({ member_id: boss.id })
    expect(await second.as('select public.whoami() w')).toEqual([{ w: { member_id: boss.id, is_admin: true } }])
    await expect(other.as('select public.claim_member($1, $2)', [INVITE, boss.id])).rejects.toThrow('bad_invite')
    await expect(other.as('select public.claim_member($1, null, $2)', [INVITE, 'wrong'])).rejects.toThrow('bad_invite')
    await other.as('select public.claim_member($1, null, $2)', [INVITE, SECOND])
    expect(await other.as('select public.whoami() w')).toEqual([{ w: { member_id: boss.id, is_admin: true } }])
    const member = await device(db, 'Curious')
    expect(Object.keys((await member.as('select * from public.members limit 1'))[0]!)).toEqual(['id', 'display_name', 'name_key', 'color', 'accessory', 'photo'])
    await expect(member.as('select public.remove_member($1)', [boss.id])).rejects.toThrow('not_allowed')
    expect(await member.as("update public.party set location_name = 'x' returning id")).toEqual([])
    expect(await member.as("update public.members set display_name = 'x' where id = $1 returning id", [boss.id])).toEqual([])
  })
})

test('groom photos: members only', async () => {
  await db.exec("insert into storage.objects (bucket_id, name) values ('groom', '1.webp')")
  const member = await device(db, 'Viewer'), outsider = await device(db)
  expect(await member.as('select name from storage.objects')).toHaveLength(1)
  expect(await outsider.as('select name from storage.objects')).toEqual([])
  await expect(member.as("insert into storage.objects (bucket_id, name) values ('groom', 'x')")).rejects.toThrow(/row-level security/)
})

test('member photos: mine to change, members only to see', async () => {
  const a = await device(db, 'Face A'), b = await device(db, 'Face B'), outsider = await device(db)
  const file = (id: string) => `${id}/22222222-2222-4222-8222-222222222222.jpg`
  const add = "insert into storage.objects (bucket_id, name) values ('faces', $1)"
  await a.as(add, [file(a.id)])
  await expect(b.as(add, [file(a.id)])).rejects.toThrow(/row-level security/)
  await expect(outsider.as(add, ['/x.jpg'])).rejects.toThrow(/row-level security/)
  expect(await b.as("select name from storage.objects where bucket_id = 'faces'")).toHaveLength(1)
  expect(await outsider.as("select name from storage.objects where bucket_id = 'faces'")).toEqual([])
  expect(await b.as("delete from storage.objects where bucket_id = 'faces' returning name")).toEqual([])
  await a.as('update public.members set photo = $2 where id = $1', [a.id, file(a.id)])
  expect(await b.as('update public.members set photo = null where id = $1 returning id', [a.id])).toEqual([])
  await expect(b.as('update public.members set photo = $2 where id = $1', [b.id, file(a.id)])).rejects.toThrow(/check constraint/)
  await expect(b.as('update public.members set photo = $2 where id = $1', [b.id, 'https://evil.example/x.jpg'])).rejects.toThrow(/check constraint/)
})

describe('writes', () => {
  test('retrying an expense keeps one row, and only its author can change it', async () => {
    const a = await device(db, 'Payer'), b = await device(db, 'Other')
    const save = 'select public.save_expense($1, $2, $3, $4, $5, $6)'
    const id = '11111111-1111-4111-8111-111111111111'
    await a.as(save, [id, 'גחלים', 9000, a.id, 'custom', [a.id, b.id]])
    await a.as(save, [id, 'גחלים', 9000, a.id, 'custom', [a.id, b.id]])
    expect(await b.as('select count(*)::int n from public.expenses')).toEqual([{ n: 1 }])
    expect(await b.as('select count(*)::int n from public.expense_participants')).toEqual([{ n: 2 }])
    await expect(b.as(save, [id, 'גחלים', 1, a.id, 'everyone', []])).rejects.toThrow('not_allowed')
    await expect(b.as('select public.delete_expense($1)', [id])).rejects.toThrow('not_allowed')
    await expect(a.as(save, ['11111111-1111-4111-8111-111111111112', 'x', 5, a.id, 'custom', []])).rejects.toThrow('no_participants')
    await expect(b.as('insert into public.expenses (id, title, amount_agorot, payer_id, created_by) values (gen_random_uuid(), $1, 1, $2, $2)', ['x', b.id])).rejects.toThrow(/permission denied/)
  })
  test('repayments only between me and someone else', async () => {
    const a = await device(db, 'R1'), b = await device(db, 'R2'), c = await device(db, 'R3')
    const add = 'insert into public.repayments (id, from_member, to_member, amount_agorot) values (gen_random_uuid(), $1, $2, 100)'
    await a.as(add, [a.id, b.id])
    await expect(c.as(add, [a.id, b.id])).rejects.toThrow(/row-level security/)
    expect(await c.as('delete from public.repayments returning id')).toEqual([])
    expect(await b.as('delete from public.repayments returning id')).toHaveLength(1)
  })
  test('claims cannot be stolen or forged, and checks record the buyer', async () => {
    const a = await device(db, 'S1'), b = await device(db, 'S2')
    const id = (await a.as<{ id: string }>('select id from public.shopping_items order by sort limit 1'))[0]!.id
    await a.as('update public.shopping_items set claimed_by = $2 where id = $1', [id, b.id])
    expect(await b.as('select claimed_by from public.shopping_items where id = $1', [id])).toEqual([{ claimed_by: a.id }])
    await expect(b.as('update public.shopping_items set claimed_by = $2 where id = $1', [id, b.id])).rejects.toThrow('already_claimed')
    await b.as('update public.shopping_items set checked = true where id = $1', [id])
    expect(await b.as('select bought_by, claimed_by from public.shopping_items where id = $1', [id])).toEqual([{ bought_by: b.id, claimed_by: null }])
  })
  test('gear: mine or unclaimed only', async () => {
    const a = await device(db, 'G1'), b = await device(db, 'G2')
    const [mine] = await a.as<{ id: string }>("insert into public.gear_items (owner_id, name) values ($1, 'רמקול') returning id", [a.id])
    expect(await b.as("update public.gear_items set name = 'x' where id = $1 returning id", [mine!.id])).toEqual([])
    const [open] = await a.as<{ id: string }>("insert into public.gear_items (name) values ('צידנית') returning id")
    expect(await b.as('update public.gear_items set owner_id = $2 where id = $1 and owner_id is null returning id', [open!.id, b.id])).toHaveLength(1)
    expect(await a.as('update public.gear_items set owner_id = $2 where id = $1 and owner_id is null returning id', [open!.id, a.id])).toEqual([])
    await expect(b.as("insert into public.gear_items (owner_id, name) values ($1, 'x')", [a.id])).rejects.toThrow(/row-level security/)
  })
})
