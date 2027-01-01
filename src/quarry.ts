import { quarryMinutes } from './settlementRecord.ts'
import { openingTime } from './home.ts'
import { benShift, serviceRecord, validOrder } from './service.ts'
import { z } from 'zod'
import type { Region } from './region.ts'
import { signed } from './toolkit/book.ts'
import type { DialogueReply } from './encounters.ts'

const stamp = z.int().positive()
export const quarryRecord = z.strictObject({
  first:stamp,reported:stamp.optional(),collected:stamp.optional(),received:stamp.optional(),
  stores:serviceRecord.optional(),ben:serviceRecord.optional(),
})
export type Quarry = z.infer<typeof quarryRecord>

export function validQuarry(r:Region) {
  const q = r.quarry
  if (!q) return r.view!=='Quarry'
  if (!signed(r)) return false
  const filed = (r.watch!.first ?? r.watch!.current.events).at(-1)!
  if (q.first<filed.minute+quarryMinutes || q.first>r.minute || openingTime(q.first)!==q.first) return false
  if (q.stores && !validOrder('stores',q.stores,q.first,r.minute)) return false
  if (!validBen(r,q.ben)) return false
  if (r.view!=='Quarry' && (q.stores?.on || q.ben?.on)) return false
  if (!validHandoff(r,q)) return false
  return r.view!=='Quarry' || (r.site==='Northlight' && !r.watch?.open && r.echo?.view==='closed')
}

function validBen(r:Region,order:Quarry['ben']) {
  if (!order) return true
  const due = benShift(r)
  if (!due || !validOrder('ben',order,due,r.minute)) return false
  const practice = r.toolkit?.log.bank?.teach
  if (!order.transfer || !practice) return true
  // Practice can follow the signed card in the same simulated minute.
  const first = practice.firstIndependent ?? practice
  return !first.transfer && !practice.transfer && first.minute>=order.filed!
}

export const conversations:Record<'tomas'|'ben',DialogueReply<string>[]> = {
  tomas:[
    {id:'ev',label:'Have you worked with Ev?',line:'Long enough to know she thinks I don’t leave enough mistakes for other people to make. Occasionally she has a point.'},
    {id:'queue',label:'Why keep a shelf of broken things?',line:'Once I knew exactly which part to order. Spent a day on that job before it came to me there was nobody left to take the order. Now we mark where we stopped.'},
  ],
  ben:[
    {id:'lists',label:'Did you make all those tags?',line:'I used to keep track of parts before I knew what half of them did. Turns out a list of parts and a list of useful parts are very different things.'},
    {id:'clock',label:'Who fixed the clock?',line:'Tomas. He’ll spend twenty minutes fixing a clock and still say he hasn’t got time for lunch.'},
  ],
}

function validHandoff(r:Region,q:Quarry) {
  const met = r.neighbors?.Millcross?.met
  const o = q.stores
  if (q.reported && (!o || !met || q.reported<Math.max(met,o.accepted+quarryMinutes) ||
      q.reported>r.minute || o.filed && o.filed<q.reported+quarryMinutes)) return false
  if (q.collected && (!o?.filed || q.collected<o.filed || q.collected>r.minute)) return false
  return !q.received || !!(met && q.collected && q.received>=Math.max(met,q.collected+quarryMinutes) && q.received<=r.minute)
}

export function status(r:Region) {
  const q = r.quarry
  if (q?.received) return 'Rowan signed for the test box at Millcross.'
  if (q?.collected) return 'Millcross box in your pack. Take it to Rowan.'
  if (q?.stores?.filed) return 'Tested · on the return shelf at Quarry.'
  if (q?.stores?.deferred) return 'On the red tray. '+(q.reported ? 'Rowan knows it needs more work.' : 'You can tell Rowan it’s still open.')
  return q?.stores ? 'Test box on the bench.' : 'Rowan’s test box is waiting at Quarry.'
}

export function handoff(r:Region,a:'collect'|'report'|'deliver'):Region {
  const q = r.quarry
  if (!q?.stores || q.received || r.toolkit?.active) return r
  if (a==='collect') {
    if (r.view!=='Quarry' || !q.stores.filed || q.collected) return r
    return {...r,quarry:{...q,collected:r.minute}}
  }
  if (r.view!=='Millcross' || !r.neighbors?.Millcross?.met) return r
  if (a==='report' && q.stores.deferred && !q.reported) return {...r,quarry:{...q,reported:r.minute}}
  if (a==='deliver' && q.collected) return {...r,quarry:{...q,received:r.minute}}
  return r
}
