import { z } from 'zod'
import { exchangeTime } from './echoRecord.ts'
import type { Region } from './region.ts'

export const towns = ['Millcross','Riverbend'] as const
export type Town = typeof towns[number]
export function town(r:Region) {
  if (r.view === 'Millcross' || r.view === 'Riverbend') return r.view
}

const time = z.int().nonnegative()
const visit = z.strictObject({ first:time, met:time.optional() })
export const settlementRecord = z.strictObject({
  Millcross:visit.optional(), Riverbend:visit.optional(),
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
  return !n.deferred || !!n.proposed
}
