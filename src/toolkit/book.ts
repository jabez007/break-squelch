import { z } from 'zod'
import { atStation, type Region } from '../region.ts'
import { day } from '../watchRecord.ts'
import type { Group } from '../technician/references.ts'
import { cards } from './cards.ts'

export const instruments = {
  bank:{group:'T7D',title:'Quarry · Restore the load bank',why:'Isolate power for resistance checks. An open reads OL. With the correct elements fitted, add series resistances or sum parallel currents. Multiply volts by milliamps for milliwatts.'},
  sweep:{group:'T9B',title:'Riverbend · Survey an antenna',why:'Look for reactance X nearest zero at the target. Lengthening lowers resonance. Compare watts at the load, not just shack SWR. Orient the antenna to match the other end.'},
  filter:{group:'T4B',title:'Northlight · Separate two signals',why:'Match the detector. Keep the entire wanted signal inside the passband and the interfering carrier outside. Compare narrow and wide filters.'},
} as const
export const jobs:Record<string,{group:Group,title:string,why:string}> = {...instruments,...cards}
const ids = Object.keys(jobs)
const screen = z.enum(['shop',...ids])
const time = z.int().nonnegative()
const demonstration = z.strictObject({
  at:time,minute:time,transfer:z.boolean(),delayed:z.boolean(),
})
const result = demonstration.extend({
  support:z.enum(['guided','feedback','independent']),
  firstIndependent:demonstration.optional(),
}).refine(s=>s.support==='independent' || !(s.transfer || s.delayed))
const track = z.strictObject({
  next:z.enum(['field','teach']),field:result.optional(),teach:result.optional(),
  started:time.optional(),help:z.enum(['guided','feedback']).optional(),
}).refine(t=>t.next==='teach' ? !!t.field : t.field ? !!t.teach : !t.teach && t.started!==undefined)
  .refine(t=>t.started!==undefined || !t.help)
export const toolkitRecord = z.strictObject({
  active:screen.optional(),log:z.record(z.string().refine(id=>ids.includes(id)),track),
})
export type Toolkit = z.infer<typeof toolkitRecord>
export type Track = z.infer<typeof track>

export function signed(r:Region) {
  return (r.watch?.first ?? r.watch?.current.events)?.at(-1)?.duty==='file'
}
function available(r:Region) {
  return signed(r) && (atStation(r) || r.view==='Quarry') && !r.watch?.open && r.echo?.view==='closed'
}
export function validToolkit(r:Region) {
  const book = r.toolkit
  if (!book) return true
  if (!signed(r) || (book.active && !available(r))) return false
  if (book.active && book.active!=='shop' && !book.log[book.active]) return false
  return Object.values(book.log).every(t => [t.field,t.teach].every(s=>
    !s || (s.minute<=r.minute && (!s.firstIndependent || s.firstIndependent.minute<=s.minute))))
}

export function latest(t:Track) {
  return t.next==='field' ? t.teach : t.field
}

export function recommend(book:Toolkit,now:number) {
  const pending = ids.filter(id=>{
    const t = book.log[id]
    return !t || t.started!==undefined || t.field?.support!=='independent'
      || t.teach?.support!=='independent' || now>=latest(t)!.at+day
  })
  // Resume open work first, then rotate the oldest completed attempts.
  const review = pending.filter(id=>book.log[id])
  const fresh = pending.filter(id=>!book.log[id])
  function priority(id:string) {
    const track = book.log[id]
    return track.started!==undefined ? -1 : latest(track)!.at
  }
  review.sort((a,b)=>priority(a)-priority(b))
  // Leave room in the checkpoint's first three for an untried activity.
  const first = fresh.shift()
  if (first) review.splice(2,0,first)
  return review.concat(fresh)
}

function update(r:Region,id:string,t:Track):Region {
  return {...r,toolkit:{active:id,log:{...r.toolkit?.log,[id]:t}}}
}

export function leaveShop(r:Region):Region {
  return r.toolkit?.active ? {...r,toolkit:{log:r.toolkit.log}} : r
}

export function openShop(r:Region):Region {
  if (!available(r)) return r
  return {...r,toolkit:{active:'shop',log:r.toolkit?.log ?? {}}}
}

export function openJob(r:Region,id:string,at:number):Region {
  if (!available(r) || !ids.includes(id)) return r
  const t = r.toolkit?.log[id] ?? {next:'field'}
  return update(r,id,{...t,started:t.started ?? at})
}

export function work(r:Region,action:'hint'|'miss',at:number):Region {
  const id = r.toolkit?.active
  if (!id || id==='shop') return r
  const t = r.toolkit!.log[id]
  if (t.started===undefined) return r
  if (action==='hint') return guideJob(r,jobs[id].group,at)
  if (t.help==='guided') return r
  return update(r,id,{...t,started:Math.min(t.started,at),help:'feedback'})
}

export function guideJob(r:Region,group:Group|Group[],at:number) {
  const groups = typeof group==='string' ? [group] : group
  if (groups.includes('T7D') && r.quarry) {
    const quarry = {...r.quarry}
    for (const id of ['stores','ben'] as const) {
      const o = quarry[id]
      if (o && !o.filed) quarry[id] = {...o,help:'guided'}
    }
    r = {...r,quarry}
  }
  if (!r.toolkit) return r
  const log = {...r.toolkit.log}
  for (const [id,t] of Object.entries(log)) {
    if (groups.includes(jobs[id].group) && t.started!==undefined) {
      log[id] = {...t,started:Math.min(at,t.started),help:'guided'}
    }
  }
  return {...r,toolkit:{...r.toolkit,log}}
}

type Result = NonNullable<Track['field']>

function firstIndependent(s?:Result) {
  if (s?.firstIndependent) return s.firstIndependent
  if (s?.support!=='independent') return
  const {at,minute,transfer,delayed} = s
  return {at,minute,transfer,delayed}
}

// Waiting with an open order cannot turn a quick retry into a fresh attempt.
function retrySupport(t:Track,spaced:boolean) {
  const last = t[t.next]
  if (last && !spaced && last.support!=='independent') {
    return last.support==='guided' || t.help==='guided' ? 'guided' : 'feedback'
  }
  return t.help ?? 'independent'
}

export function fileResult(r:Region,at:number):Region {
  const id = r.toolkit?.active
  if (!id || id==='shop') return r
  const t = r.toolkit!.log[id]
  if (t.started===undefined) return r
  const previous = latest(t)
  const spaced = !!previous && t.started>=previous.at+day
  const support = retrySupport(t,spaced)
  const transfer = support==='independent' && t.next==='teach' && !t.teach && !(id==='bank' && r.quarry?.ben?.filed)
  const delayed = support==='independent' && spaced
  const result:Result = {support,minute:r.minute,at,transfer,delayed}
  const first = firstIndependent(t[t.next])
  if (first) result.firstIndependent = first
  const {field,teach} = t
  return update(r,id,t.next==='field' ? {field:result,teach,next:'teach'} : {field,teach:result,next:'field'})
}
