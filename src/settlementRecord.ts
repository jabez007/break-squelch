import { z } from 'zod'
import { missing, readbackMatches, receptionRecord, wording } from './reception.ts'
import { riverbend, repeater } from './network.ts'
import { exchangeTime } from './echoRecord.ts'
import type { Region } from './region.ts'

export const towns = ['Millcross','Riverbend'] as const
export type Town = typeof towns[number]
export function town(r:Region) {
  if (r.view === 'Millcross' || r.view === 'Riverbend') return r.view
}

const time = z.int().nonnegative()
const visit = z.strictObject({ first:time, met:time.optional() })
export const cartMinutes = 45
export const quarryMinutes = 45
export const loadingMinutes = 30
export function nextCart(minute:number) {
  return (Math.floor(minute/1440)+1)*1440+720
}

const site = z.enum(['Northlight','Ridge'])
const proof = z.strictObject({site,minute:time})
const slip = z.strictObject({
  minute:time, rx:receptionRecord, draft:z.string().max(90),
})
export const settlementRecord = z.strictObject({
  Millcross:visit.optional(), Riverbend:visit.optional(),
  plan:time.optional(), filed:time.optional(), second:time.optional(),
  fallback:proof.optional(), other:proof.optional(),
  limit:proof.extend({reason:z.enum(['weak-rx','weak-tx'])}).optional(),
  slip:slip.optional(), cartHelp:z.enum(['guided','feedback']).optional(),
  firstCopy:z.strictObject({minute:time,site,khz:z.literal([riverbend,repeater.output]),
    support:z.enum(['guided','feedback','independent'])}).optional(),
  booking:z.strictObject({ at:time, confirmed:time, by:z.enum(['landing','radio']) }).optional(),
  loaded:time.optional(), receipt:time.optional(),
  memory:time.optional(), told:time.optional(),
  tally:time.optional(), tags:time.optional(), proposed:time.optional(), deferred:z.literal(true).optional(),
})
export type Neighbors = z.infer<typeof settlementRecord>

export function validNeighbors(r:Region) {
  const n = r.neighbors
  const here = town(r)
  if (here && !n?.[here]) return false
  if (!n) return true
  const agreement = exchangeTime(r)
  if (!agreement) return false
  for (const place of towns) {
    const v = n[place]
    if (v && (v.first < agreement || v.first > r.minute || (v.met != null && (v.met < v.first || v.met > r.minute)))) return false
  }
  for (const stamp of [n.tally,n.tags]) {
    if (stamp != null && (!n.Millcross || stamp < n.Millcross.first || stamp > r.minute)) return false
  }
  if (n.proposed != null && (!n.Millcross?.met || !n.tally || !n.tags ||
    n.proposed < Math.max(n.Millcross.met,n.tally,n.tags) || n.proposed > r.minute)) return false
  if (n.memory != null && (!n.proposed || n.memory < n.proposed || n.memory > r.minute)) return false
  if (n.told != null && (!n.receipt || n.told < n.receipt+cartMinutes || n.told > r.minute)) return false
  return validCart(n,r.minute) && validRadio(n,r.minute) && validRoutes(n,r)
}

function validRadio(n:Neighbors,now:number) {
  const s = n.slip
  const booking = n.booking
  const copy = n.firstCopy
  if (n.cartHelp && !n.proposed) return false
  if (copy && (!n.proposed || copy.minute < n.proposed || copy.minute > now)) return false
  if (!s) return booking?.by !== 'radio'
  if (!n.proposed || s.minute < n.proposed || s.minute > now) return false
  const fix = s.rx.recovery
  if (fix && (fix.minute < s.minute || fix.minute > now)) return false
  if (fix?.kind === 'guide' && n.cartHelp !== 'guided') return false
  if (fix?.kind === 'repeat' && fix.khz !== riverbend && fix.khz !== repeater.output) return false
  if (!booking) return true
  if (!copy || copy.minute > booking.confirmed) return false
  if (copy.minute === booking.confirmed && copy.support !== (n.cartHelp ?? 'independent')) return false
  return booking.by === 'radio' && booking.confirmed >= (fix?.minute ?? s.minute) &&
    booking.at === nextCart(s.minute) && !missing('cart',s.rx) && readbackMatches(wording('cart'),s.draft)
}

export function landingProof(r:Region) {
  const t = r.traffic?.landing
  const original = (t?.first ?? t?.messages)?.[0]
  return original?.ack && !original.received.via ? original.received : undefined
}

function validRoutes(n:Neighbors,r:Region) {
  const {plan,fallback,limit,filed,second,other} = n
  if (plan == null) return !(fallback || limit || filed || second || other)
  if (!n.Riverbend?.met || plan < n.Riverbend.met || plan > r.minute) return false
  if (limit && (limit.minute < plan || limit.minute > r.minute)) return false
  if (fallback) {
    const prior = landingProof(r)
    const logged = prior && prior.minute === fallback.minute && prior.site === fallback.site
    if (fallback.minute > r.minute || (!logged && fallback.minute < plan)) return false
  }
  if (filed == null) return !second && !other
  const result = fallback ?? limit
  if (!result || filed < Math.max(plan,result.minute) || filed > r.minute) return false
  if (second == null) return !other
  if (!fallback || second < filed || second > r.minute) return false
  return !other || (other.site !== fallback.site && other.minute >= second && other.minute <= r.minute)
}

function validCart(n:Neighbors,now:number) {
  const {booking,loaded,receipt} = n
  if (n.deferred && (!n.proposed || booking)) return false
  if (!booking) return loaded == null && receipt == null
  if (!n.proposed || booking.confirmed < n.proposed || booking.confirmed > now || booking.at !== nextCart(booking.confirmed)) return false
  if (booking.by === 'landing' && (!n.Riverbend?.met || n.Riverbend.met > booking.confirmed)) return false
  if (loaded == null) return receipt == null
  if (loaded < booking.at || loaded >= booking.at+loadingMinutes || loaded > now) return false
  return receipt == null || (!!n.Riverbend && n.Riverbend.first <= receipt && receipt >= loaded+cartMinutes && receipt <= now)
}
