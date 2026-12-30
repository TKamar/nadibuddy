import type { PGlite } from '@electric-sql/pglite'
import { beforeAll, beforeEach, expect, test } from 'vitest'
import { device, freshDb } from './db'

let db: PGlite
type Device = Awaited<ReturnType<typeof device>>
const p: Device[] = []
// One database for the file (booting Postgres is the slow part); every test starts with no cars.
beforeAll(async () => {
  db = await freshDb()
  for (let i = 0; i < 8; i++) p.push(await device(db, `p${i}`))
}, 60_000)
beforeEach(async () => { await db.exec('delete from public.rides; delete from public.ride_notices') })
const drive = async (d: Device, seats = 4, confirm = false) =>
  (await d.as<{ id: string }>("select public.create_ride('', '', '', $1, $2) id", [seats, confirm]))[0]!.id
const join = (d: Device, ride: string, confirm = false) => d.as('select public.join_ride($1, $2)', [ride, confirm])
const riders = async (ride: string) => (await db.query<{ n: number }>('select count(*)::int n from public.ride_passengers where ride_id = $1', [ride])).rows[0]!.n

test('driver plus four, then full', async () => {
  const r = await drive(p[0]!)
  for (const i of [1, 2, 3, 4]) await join(p[i]!, r)
  await expect(join(p[5]!, r)).rejects.toThrow('ride_full')
  expect(await riders(r)).toBe(4)
  await expect(p[0]!.as("select public.take_groom()")).rejects.toThrow('no_room_for_groom')
})
test('the groom takes one of the four seats', async () => {
  const r = await drive(p[0]!)
  await p[0]!.as('select public.take_groom()')
  for (const i of [1, 2, 3]) await join(p[i]!, r)
  await expect(join(p[4]!, r)).rejects.toThrow('ride_full')
})
test('one crown, handed over only after confirming', async () => {
  const a = await drive(p[0]!), b = await drive(p[1]!)
  await p[0]!.as('select public.take_groom()')
  await expect(p[1]!.as('select public.take_groom()')).rejects.toThrow('confirm_handover')
  await p[1]!.as('select public.take_groom(true)')
  expect((await db.query('select groom_ride_id g from public.party')).rows).toEqual([{ g: b }])
  await p[0]!.as('select public.release_groom()') // not the crowned driver: changes nothing
  expect((await db.query('select groom_ride_id g from public.party')).rows).toEqual([{ g: b }])
  expect(a).not.toBe(b)
})
test('one car per person, moving needs confirming, drivers cannot ride', async () => {
  const a = await drive(p[0]!), b = await drive(p[1]!)
  await join(p[2]!, a)
  await expect(join(p[2]!, b)).rejects.toThrow('confirm_move')
  await join(p[2]!, b, true)
  expect([await riders(a), await riders(b)]).toEqual([0, 1])
  await expect(join(p[0]!, b)).rejects.toThrow('driver_cannot_ride')
})
test('a passenger who opens a car gives up the old seat', async () => {
  const a = await drive(p[0]!)
  await join(p[1]!, a)
  await expect(drive(p[1]!)).rejects.toThrow('confirm_move')
  await drive(p[1]!, 4, true)
  expect(await riders(a)).toBe(0)
})
test('seats: one to four, never below the people inside', async () => {
  const r = await drive(p[0]!)
  await p[0]!.as('select public.take_groom()')
  await join(p[1]!, r)
  const seats = (n: number, who = p[0]!) => who.as("select public.update_ride('', '', '', $1)", [n])
  await expect(seats(1)).rejects.toThrow('seats_taken')
  await expect(seats(5)).rejects.toThrow('bad_seats')
  await seats(2)
  await expect(join(p[2]!, r)).rejects.toThrow('ride_full')
  await expect(p[2]!.as("select public.update_ride('', '', '', 4, $1)", [r])).rejects.toThrow('not_allowed')
  await expect(p[2]!.as('select public.cancel_ride($1)', [r])).rejects.toThrow('not_allowed')
  await expect(drive(p[3]!, 5)).rejects.toThrow('bad_seats')
})
test('cancelling frees passengers, tells only them, and drops the crown', async () => {
  const r = await drive(p[0]!)
  await p[0]!.as('select public.take_groom()')
  await join(p[1]!, r)
  await p[0]!.as('select public.cancel_ride()')
  expect(await riders(r)).toBe(0)
  expect((await db.query('select groom_ride_id g from public.party')).rows).toEqual([{ g: null }])
  expect(await p[1]!.as('select driver_name from public.ride_notices')).toEqual([{ driver_name: 'p0' }])
  expect(await p[2]!.as('select driver_name from public.ride_notices')).toEqual([])
  await join(p[1]!, await drive(p[2]!))
  expect(await p[1]!.as('select * from public.ride_notices')).toEqual([])
})
test('rides cannot be written around the rules', async () => {
  const r = await drive(p[0]!)
  await expect(p[1]!.as('insert into public.ride_passengers (member_id, ride_id) values ($1, $2)', [p[1]!.id, r])).rejects.toThrow(/permission denied/)
  await expect(p[0]!.as('update public.rides set seats = 9')).rejects.toThrow(/permission denied/)
  await expect(p[0]!.as('update public.party set groom_ride_id = $1', [r])).rejects.toThrow(/permission denied/)
})

test('seating other people keeps every seat rule and is refused to everyone else', async () => {
  const boss = p[7]!, r = await drive(p[0]!, 2), other = await drive(p[1]!, 4)
  const seat = (d: Device, who: string, ride: string | null) => d.as('select public.seat_member($1, $2)', [who, ride])
  await expect(seat(p[2]!, p[3]!.id, r)).rejects.toThrow('not_allowed')
  await expect(p[2]!.as('select public.crown_ride($1)', [r])).rejects.toThrow('not_allowed')
  await db.query('insert into private.admins values ($1)', [boss.id])
  try {
    await seat(boss, p[3]!.id, r); await seat(boss, p[3]!.id, r)
    await boss.as('select public.crown_ride($1)', [r])
    await expect(seat(boss, p[4]!.id, r)).rejects.toThrow('ride_full')
    await expect(seat(boss, p[0]!.id, other)).rejects.toThrow('driver_cannot_ride')
    await seat(boss, p[3]!.id, other)
    expect([await riders(r), await riders(other)]).toEqual([0, 1])
    await seat(boss, p[3]!.id, null)
    expect(await riders(other)).toBe(0)
  } finally { await db.exec('delete from private.admins') }
})
