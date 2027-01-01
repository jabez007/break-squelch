import { z } from 'zod'
import { bankCase, loadBank, meterInterlock, probe, type Element, type Mode, type Socket } from './toolkit/instruments.ts'
import type { Region } from './region.ts'
import { refreshStation } from './traffic.ts'
import { supportLabels } from './learning.ts'

export const jobs = ['stores','ben'] as const
export type Job = typeof jobs[number]
export const titles = {stores:'A test box for the stores desk',ben:'A Method, Not a Miracle'}
export type BenchAction = 'accept'|'wait'|'switch'|'hint'|'defer'|'resume'|
  {suspect:Element}|{mode:Mode,socket:Socket}|{fit:Element}|{file:number}

const time = z.int().nonnegative()
const part = z.enum(['R1','R2'])
const reading = z.string().min(1).max(30).optional()
export const serviceRecord = z.strictObject({
  accepted:time,on:z.boolean(),suspect:part.optional(),help:z.enum(['guided','feedback']).optional(),
  before:reading,R1:reading,R2:reading,fitted:part.optional(),after:reading,
  transfer:z.literal(true).optional(),deferred:z.literal(true).optional(),filed:time.optional(),mw:z.number().optional(),
})
export type Order = z.infer<typeof serviceRecord>

export function fixture(id:Job,repaired=false) {
  const d = bankCase(id==='ben')
  return loadBank(d.voltage,d.second,d.layout,repaired ? undefined : d.fault)
}

export function validOrder(id:Job,o:Order,earliest:number,now:number) {
  if (o.accepted<earliest || o.accepted>now) return false
  if (o.deferred && o.on || o.transfer && (id!=='ben' || !o.filed || o.help)) return false
  if (!o.suspect && (o.before || o.R1 || o.R2)) return false
  const original = fixture(id)
  for (const point of ['R1','R2'] as const) {
    if (o[point]!==undefined && o[point]!==probe(original,false,'Ω',point)) return false
  }
  if (o.before!==undefined && o.before!==probe(original,true,'mA','link')) return false
  if (o.fitted && (!o.R1 || !o.R2 || !o.before || o.fitted!==bankCase(id==='ben').fault)) return false
  const repaired = fixture(id,true)
  if (o.after!==undefined && (!o.fitted || o.after!==probe(repaired,true,'mA','link'))) return false
  if (o.filed===undefined) return o.mw===undefined
  return !!o.after && o.mw===repaired.mw && !o.deferred && !o.on && o.filed>=o.accepted && o.filed<=now
}

export function note(id:Job,o:Order) {
  const lines = [o.before && 'As received '+o.before,o.R1 && 'R1 '+o.R1,o.R2 && 'R2 '+o.R2,
    o.fitted && 'Replaced '+o.fitted,o.after && 'Retest '+o.after]
  if (o.filed) lines.push(o.mw+' mW',supportLabels[o.help ?? 'independent'])
  return lines.filter(Boolean).join(' · ') || 'No readings yet.'
}

export function benShift(r:Region) {
  const at = r.quarry?.stores?.filed
  return at && at+30
}

function miss(o:Order,why:string) {
  o.help ??= 'feedback'
  return why
}

function measure(o:Order,id:Job,mode:Mode,socket:Socket) {
  const blocked = meterInterlock(o.on,mode,socket)
  if (blocked) return miss(o,blocked)
  const reading = probe(fixture(id,!!o.fitted),o.on,mode,socket)
  if (mode==='Ω' && !o.on && socket!=='link' && !o.fitted) o[socket] = reading
  if (mode==='mA' && o.on && socket==='link') o[o.fitted ? 'after' : 'before'] = reading
  return socket+' · '+reading
}

function replace(o:Order,id:Job,which:Element) {
  if (o.fitted) return 'The replacement is in. Check the total current.'
  if (o.on) return miss(o,'Disconnect the supply first.')
  if (!o.before) return miss(o,'Measure the original load at the powered current link first.')
  if (!o.R1 || !o.R2) return miss(o,'Compare both isolated resistance readings before using a spare.')
  if (which!==bankCase(id==='ben').fault) return miss(o,'That part matches the drawing. Look for an open circuit.')
  o.fitted = which
  return which+' replaced. The tag stays red until the powered test.'
}

function handle(o:Order,id:Job,a:BenchAction,minute:number) {
  if (a==='hint') {
    o.help = 'guided'
    return 'Tomas · “Read mA at the link with power on. Power off for Ω. Find the OL, fit a matching spare, then compare the new link reading. Volts times milliamps gives milliwatts.”'
  }
  if (typeof a==='string') return ''
  if ('suspect' in a) {
    o.suspect ??= a.suspect
    return 'Ben · “Pencil for guesses. Ink for readings.”'
  }
  if (!o.suspect) return 'Mark a first suspect. It’s fine to change your mind.'
  if ('mode' in a) return measure(o,id,a.mode,a.socket)
  if ('fit' in a) return replace(o,id,a.fit)
  if (!o.after) return miss(o,'No powered retest on the card yet.')
  if (a.file!==fixture(id,true).mw) return miss(o,'The power doesn’t match the retest. Check volts times milliamps.')
  o.on = false
  o.mw = a.file
  o.filed = minute
  return 'Power disconnected. Card signed.'
}

export function service(r:Region,id:Job,a:BenchAction) {
  const q = r.quarry
  const unchanged = {region:r,notice:''}
  if (!q || r.view!=='Quarry' || r.toolkit?.active) return unchanged
  const due = benShift(r)
  if (id==='ben' && (!due || due>r.minute)) {
    if (a!=='wait' || !due) return unchanged
    return {region:refreshStation(r,{...r,minute:due}),notice:'Ben has the next box.'}
  }
  const prior = q[id]
  if (!prior && a!=='accept' || prior && a==='accept' || prior?.filed) return unchanged
  if (!!prior?.deferred !== (a==='resume')) return unchanged
  const o:Order = prior ? {...prior} : {accepted:r.minute,on:true}
  if (a==='switch') o.on = !o.on
  if (a==='defer') { o.deferred = true; o.on = false }
  if (a==='resume') delete o.deferred
  const notice = handle(o,id,a,r.minute)
  // The same parallel drawing can be encountered first on the practice bank.
  if (id==='ben' && o.filed && !o.help && !r.toolkit?.log.bank?.teach) o.transfer = true
  return {region:{...r,quarry:{...q,[id]:o}},notice}
}
