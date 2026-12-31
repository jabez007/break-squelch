import { z } from 'zod'
import type { Region } from './region.ts'
import { arrival, localTime, nextWindow, scheduled } from './schedule.ts'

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
export type HomeAction = 'shack' | 'depot' | 'rest' | 'join' | 'postpone' | 'keep' | 'pack-meter' | {identity:Identity}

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
  const done = (home?.checkIn ?? -1) >= start
  const open = !done && minute >= opening && minute < start+noon && scheduled('Millcross',minute)
  const next = nextWindow('Millcross',minute)
  const normal = open ? minute : done || next >= start+noon ? tomorrow : Math.max(opening,next)
  const at = Math.max(normal,home?.deferred ?? 0)
  const deferred = at > normal
  return {ready:open && !deferred,at,deferred,normal}
}

export function atHome(r:Region,a:HomeAction):Region {
  if (r.site !== 'Northlight') return r
  if (a === 'depot' || a === 'shack') {
    if (a === r.view) return r
    return {...r,view:a,minute:r.minute+(a === 'depot' || r.view === 'depot' ? 25 : 0)}
  }
  const home = {...r.home}
  if (typeof a === 'object') home.identity = a.identity
  else if (a === 'pack-meter') home.meter = true
  else if (a === 'keep') delete home.deferred
  else if (a === 'postpone') {
    const slot = appointment(r)
    if (slot.deferred) return r
    home.deferred = nextMorning(slot.at)
  }
  else return {...r,view:'shack',minute:a === 'rest' ? nextMorning(r.minute) : appointment(r).at}
  return {...r,home}
}

const suggestions = {
  Investigate:'The Bellweather files are still on the shelf.',
  Connect:'There may be traffic from the landing crew.',
  Learn:'Try the spare circuit on the bench.',
  Build:'The antenna analyzer is back in its case.',
  Explore:'Take the portable up to Alder for a listen.',
}

export function watchNote(r:Region) {
  const watch = r.watch
  if (!watch) return 'The Chair Beside the Bench · Ev pulls up a chair and reaches for the dial. She stops. “The pump crew needs me for an hour. You can do the next one. I’ll be close.”'
  const events = watch.first ?? watch.current.events
  const filed = events.find(e => e.duty === 'file')
  if (!filed) return 'Ev left the watch card in your chair. Pick up where you left off.'
  if (r.minute < nextMorning(filed.minute)) return 'Your signed log lies open beside the mic. Ev settles into her chair. “Let’s read it together in the morning.”'
  const ack = events.find(e => e.duty === 'ack')!
  const reason = r.home?.identity?.reason
  const offer = r.toolkit?.log.bank?.field ? 'The Quarry test notes are filed.' : 'Ev brought a load bank from Tomas at Quarry Exchange. The job slip is in the toolkit.'
  if (r.minute >= nextMorning(filed.minute)+day) return 'Your first watch is open at the Millcross receipt. '+offer
  return 'The Morning After · Ev turns to the Millcross receipt. “'+localTime(ack.minute)
    +'. You waited for the answer. I got to finish my tea this time. Keep the chair.” '+offer+(reason ? ' '+suggestions[reason] : '')
}
