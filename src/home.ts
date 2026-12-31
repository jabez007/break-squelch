import { z } from 'zod'
import type { Region } from './region.ts'
import { arrival, nextWindow, scheduled } from './schedule.ts'

export const reasons = {
  Investigate:'Find out what happened', Connect:'Reconnect neighbors', Learn:'Learn repairs',
  Build:'Build a dependable station', Explore:'See what’s out there',
}
export const experience = ['New','Some practice','Experienced'] as const
const identity = z.strictObject({
  name:z.string().max(32), reason:z.enum(Object.keys(reasons) as (keyof typeof reasons)[]).optional(), experience:z.enum(experience).optional(),
})
export type Identity = z.infer<typeof identity>

const stamp = z.int().min(arrival).max(100_000_000)
export const homeRecord = z.strictObject({
  identity:identity.optional(), checkIn:stamp.optional(), deferred:stamp.optional(),
  ridge:z.boolean().optional(), meter:z.boolean().optional(),
})
export type Home = z.infer<typeof homeRecord>
export type HomeAction = 'rest' | 'join' | 'postpone' | 'pack-meter' | {identity:Identity}

const day = 1440
const dawn = 360
const noon = 720
const morningSlot = nextWindow('Millcross',day+420) - day
export function dayPart(minute:number) {
  const local = minute % day
  if (local < dawn || local >= 1260) return 'Night'
  if (local < noon) return 'Morning'
  return local < 1080 ? 'Afternoon' : 'Evening'
}

// Rowan keeps the first Millcross slot after seven, then each normal window until noon.
export function nextMorning(minute:number) {
  const today = minute - minute % day + morningSlot
  return today > minute ? today : today + day
}

export function appointment(r:Region) {
  const {minute,home} = r
  const start = minute - minute % day
  const opening = start+morningSlot
  const tomorrow = opening+day
  const floor = Math.max(opening, home?.deferred ?? 0, (home?.checkIn ?? -1) >= start ? tomorrow : 0)
  const ready = minute >= floor && minute < start+noon && scheduled('Millcross',minute)
  const next = nextWindow('Millcross',minute)
  const at = ready ? minute : Math.max(floor,next < start+noon ? next : tomorrow)
  return {ready,at}
}

export function atHome(r:Region,a:HomeAction):Region {
  if (r.site !== 'Northlight') return r
  const home = {...r.home}
  if (typeof a === 'object') home.identity = a.identity
  else if (a === 'pack-meter') home.meter = true
  else if (a === 'postpone') home.deferred = nextMorning(appointment(r).at)
  else return {...r,minute:a === 'rest' ? nextMorning(r.minute) : appointment(r).at}
  return {...r,home}
}
