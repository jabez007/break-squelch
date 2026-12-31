import { notebook, validBook } from './remember.ts'
import { homeCheck } from './homeCheck.ts'
import { z } from 'zod'
import { archiveEntry, conclusion, validConclusion } from './investigation.ts'
import { skills } from './echoPractice.ts'
import { center, endOfPass } from './echoRadio.ts'
import type { Region } from './region.ts'

const stamp = z.int().nonnegative()
export const echoRecord = z.strictObject({
  view:z.enum(['closed','shack','archive']),started:stamp,visited:stamp.optional(),completedAt:stamp.optional(),
  kit:z.boolean(),receiver:z.strictObject({
    baud:z.literal([300,1200]),battery:z.boolean(),remote:z.boolean(),attenuator:z.boolean(),
  }),
  book:notebook,baseline:z.number().optional(),index:z.int().min(0).max(endOfPass),
  khz:z.int().min(center-10).max(center+10).multipleOf(5),
  home:homeCheck.optional(),skills,notice:z.string().max(360),
  records:z.array(archiveEntry).max(5),conclusions:z.array(conclusion).max(2),
})
export type Echo = z.infer<typeof echoRecord>

export function exchangeTime(r:Region) {
  const seeds = r.traffic?.seeds
  return (seeds?.first ?? seeds?.messages)?.[1]?.ack?.minute
}

export function readyToReturn(e:Echo) {
  return e.conclusions.length === 2 && Object.values(e.skills).every(task => task.success)
}

function validSources(e:Echo,end:number) {
  const ids = new Set(e.records.map(item => item.id))
  if (ids.size !== e.records.length) return false
  const packet = e.skills.packet.success
  if (ids.has('clue.e07') !== !!packet) return false
  return e.records.every(item => {
    if (item.minute > end) return false
    if (item.id === 'clue.e09') return item.minute >= e.started
    if (!e.visited || item.minute < e.visited) return false
    if (item.id === 'clue.e06') return true
    if (item.id === 'clue.e07') return packet?.minute === item.minute
    return !!packet && item.minute >= packet.minute
  })
}

function validWork(e:Echo,end:number) {
  if (e.kit && !e.visited) return false
  if (e.skills.interference.success && e.baseline === undefined) return false
  if (!e.kit && (e.baseline !== undefined || e.index !== 0)) return false
  return Object.values(e.skills).every(task => {
    if (!e.kit && (task.guided || task.missed || task.observation)) return false
    return !task.success || !!e.visited && task.success.minute >= e.visited && task.success.minute <= end
  })
}

function validTrip(r:Region,e:Echo) {
  const seed = exchangeTime(r)
  if (!seed || e.started < seed || e.started > r.minute) return false
  if (e.view !== 'closed' && r.site !== 'Northlight') return false
  if (e.view === 'archive' && !e.visited) return false
  if (e.visited && (e.visited < e.started || e.visited > r.minute)) return false
  if (e.completedAt && (!readyToReturn(e) || e.completedAt > r.minute)) return false
  return true
}

// Validate event order and provenance without replaying a receiver or a satellite model.
export function validEcho(r:Region) {
  const e = r.echo
  if (!e) return true
  if (!validTrip(r,e) || !validBook(r,e)) return false
  if (e.home && !e.completedAt) return false
  const transfer = e.home?.record.success
  if (transfer && (transfer.minute < e.completedAt! || transfer.minute > r.minute || e.home?.baseline === undefined)) return false
  const end = e.completedAt ?? r.minute
  if (!validSources(e,r.minute) || !validWork(e,end)) return false
  if (new Set(e.conclusions.map(item => item.claim)).size !== e.conclusions.length) return false
  return e.conclusions.every(item => item.minute <= end && validConclusion(e.records,item))
}
