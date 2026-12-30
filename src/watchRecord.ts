import { z } from 'zod'
import { inspect, planRecord, testRecord } from './watchBench.ts'
import { assignments, destination, isCall, steps } from './watchContent.ts'
import { frequencies } from './trafficContent.ts'
import { sameWords } from './trafficRecord.ts'
import type { Region } from './region.ts'

const time = z.int().nonnegative()
const entry = z.strictObject({
  duty:z.enum(steps), minute:time, at:time, note:z.string().min(1).max(220),
  support:z.enum(['guided','feedback','independent']), khz:z.int().optional(),
})
export type Entry = z.infer<typeof entry>
const journal = z.array(entry).max(steps.length)
const run = z.strictObject({
  scenario:z.enum(['watch','drill']), started:time, beganAt:time, previousAt:time.optional(), repeated:z.boolean().optional(),
  plan:planRecord, line:testRecord, events:journal,
  draft:z.string().max(80), notice:z.string().max(260),
  guided:z.boolean(), missed:z.boolean(), identified:z.boolean(),
  listened:z.int().optional(),
})
export const watchRecord = z.strictObject({
  open:z.boolean(), current:run, first:journal.optional(),
})
export type Watch = z.infer<typeof watchRecord>
export type Shift = Watch['current']

export function nextDuty(s:Shift) {
  return steps.at(s.events.length)
}

function ordered(entries:Entry[],start:number,end:number) {
  let previous = start
  return entries.every(({duty,minute,khz},i) => {
    if (duty !== steps[i] || minute < previous || minute > end) return false
    previous = minute
    if (!isCall(duty)) return khz === undefined
    return frequencies(destination(duty)).some(c => c.khz === khz)
  })
}

function validShift(s:Shift,earliest:number,end:number) {
  if (s.started < earliest || s.started > end || !ordered(s.events,s.started,end)) return false
  if (s.events.length && inspect(s.plan,s.scenario)) return false
  if (s.events.length >= 2 && !s.line.repaired) return false
  if (s.events.some(e => e.duty === 'copy') && !sameWords(s.draft,assignments[s.scenario].priority)) return false
  return true
}

export function validWatch(r:Region) {
  if (!r.watch) return true
  const {current,first,open} = r.watch
  const start = r.echo?.completedAt
  if (!start || (open && (r.site !== 'Northlight' || r.echo?.view !== 'closed'))) return false
  if ((current.scenario === 'drill') !== !!first) return false
  if (!!first !== (current.previousAt !== undefined)) return false
  if (first && (first.length !== steps.length || !ordered(first,start,current.started))) return false
  return validShift(current,first?.at(-1)?.minute ?? start,r.minute)
}

export const day = 24*60*60*1000
export function dueAt(w:Watch) {
  const filed = w.current.events.find(e => e.duty === 'file')
  return filed ? filed.at + day : undefined
}
