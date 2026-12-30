import { useMemo } from 'react'
import { supabase } from './client'
import type { AppError } from './errors'
import { useMembers } from './members'
import { useMe } from './session'
import { optimistic, useTable, type Row } from './store'

export type Ride = Row<'rides'>
export type RideDraft = { departure: string; departsAt: string; note: string; seats: number }
/** One car as the page shows it. The groom counts as a person in every number. */
export type Car = Ride & { passengers: string[]; groom: boolean; free: number }

/** Id of a car the server has not confirmed yet. */
export const PENDING = 'pending'
const quietly = (code: string) => ({ quiet: (e: AppError) => e.code === code })
const byTime = (a: { created_at: string }, b: { created_at: string }) => Date.parse(a.created_at) - Date.parse(b.created_at)

export function useCars() {
  const me = useMe(), members = useMembers()
  const rides = useTable('rides'), riders = useTable('ride_passengers'), party = useTable('party')
  const groomRide = party.rows[0]?.groom_ride_id ?? null
  return useMemo(() => {
    const cars: Car[] = [...rides.rows].sort((a, b) => byTime(a, b) || a.id.localeCompare(b.id)).map((r) => {
      const passengers = riders.rows.filter((p) => p.ride_id === r.id).sort(byTime).map((p) => p.member_id)
      const groom = r.id === groomRide
      return { ...r, passengers, groom, free: Math.max(0, r.seats - passengers.length - Number(groom)) }
    })
    const seated = new Set(cars.flatMap((c) => [c.driver_id, ...c.passengers]))
    return {
      cars,
      waiting: members.filter((m) => !seated.has(m.id)),
      free: cars.reduce((n, c) => n + c.free, 0),
      mine: cars.find((c) => c.driver_id === me) ?? null,
      riding: cars.find((c) => c.passengers.includes(me)) ?? null,
      crowned: cars.find((c) => c.groom) ?? null,
    }
  }, [rides.rows, riders.rows, groomRide, members, me])
}

const now = () => new Date().toISOString()
const without = (id: string) => (rows: Row<'ride_passengers'>[]) => rows.filter((p) => p.member_id !== id)
const noNotice = (id: string) => (rows: Row<'ride_notices'>[]) => rows.filter((n) => n.member_id !== id)

export const createRide = (me: string, d: RideDraft, confirmed: boolean) =>
  optimistic({
    rides: (rows) => rows.some((r) => r.driver_id === me) ? rows
      : [...rows, { id: PENDING, driver_id: me, departure: d.departure.trim(), departs_at: d.departsAt.trim(), note: d.note.trim(), seats: d.seats, created_at: now() }],
    ride_passengers: without(me), ride_notices: noNotice(me),
  }, () => supabase.rpc('create_ride', { p_departure: d.departure, p_departs_at: d.departsAt, p_note: d.note, p_seats: d.seats, p_confirm_move: confirmed }), quietly('confirm_move'))

export const updateRide = (id: string, d: RideDraft) =>
  optimistic({ rides: (rows) => rows.map((r) => r.id === id ? { ...r, departure: d.departure.trim(), departs_at: d.departsAt.trim(), note: d.note.trim(), seats: d.seats } : r) },
    () => supabase.rpc('update_ride', { p_departure: d.departure, p_departs_at: d.departsAt, p_note: d.note, p_seats: d.seats, p_ride_id: id }))

export const cancelRide = (id: string) =>
  optimistic({
    rides: (rows) => rows.filter((r) => r.id !== id),
    ride_passengers: (rows) => rows.filter((p) => p.ride_id !== id),
    party: (rows) => rows.map((p) => p.groom_ride_id === id ? { ...p, groom_ride_id: null } : p),
  }, () => supabase.rpc('cancel_ride', { p_ride_id: id }))

export const joinRide = (me: string, id: string, confirmed: boolean) => {
  const seat = { member_id: me, ride_id: id, created_at: now() }
  return optimistic({ ride_passengers: (rows) => [...without(me)(rows), seat], ride_notices: noNotice(me) },
    () => supabase.rpc('join_ride', { p_ride_id: id, p_confirm_move: confirmed }), quietly('confirm_move'))
}
export const leaveRide = (me: string) => optimistic({ ride_passengers: without(me) }, () => supabase.rpc('leave_ride'))

/** Seats someone else in a car, or takes them out with null. The server decides who may. */
export const seatMember = (memberId: string, rideId: string | null) =>
  optimistic({ ride_passengers: (rows) => [...without(memberId)(rows), ...(rideId ? [{ member_id: memberId, ride_id: rideId, created_at: now() }] : [])] },
    () => supabase.rpc('seat_member', { p_member_id: memberId, ...(rideId && { p_ride_id: rideId }) }))

export const takeGroom = (id: string, confirmed: boolean) =>
  optimistic({ party: (rows) => rows.map((p) => ({ ...p, groom_ride_id: id })) }, () => supabase.rpc('take_groom', { p_confirm_handover: confirmed }), quietly('confirm_handover'))
/** Puts the groom in someone else's car. The server decides who may. */
export const crownRide = (id: string) =>
  optimistic({ party: (rows) => rows.map((p) => ({ ...p, groom_ride_id: id })) }, () => supabase.rpc('crown_ride', { p_ride_id: id }))
export const releaseGroom = (id: string) =>
  optimistic({ party: (rows) => rows.map((p) => p.groom_ride_id === id ? { ...p, groom_ride_id: null } : p) }, () => supabase.rpc('release_groom', { p_ride_id: id }))

export const dismissNotice = (me: string) =>
  optimistic({ ride_notices: noNotice(me) }, () => supabase.from('ride_notices').delete().eq('member_id', me))
