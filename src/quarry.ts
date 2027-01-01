import { benShift, serviceRecord, validOrder } from './service.ts'
import { z } from 'zod'
import type { Region } from './region.ts'
import { signed } from './toolkit/book.ts'
import type { DialogueReply } from './encounters.ts'

export const quarryRecord = z.strictObject({
  first:z.int().nonnegative(),stores:serviceRecord.optional(),ben:serviceRecord.optional(),
})
export type Quarry = z.infer<typeof quarryRecord>

export function validQuarry(r:Region) {
  const q = r.quarry
  if (!q) return r.view!=='Quarry'
  if (!signed(r)) return false
  const filed = (r.watch!.first ?? r.watch!.current.events).at(-1)!
  if (q.first<filed.minute || q.first>r.minute) return false
  if (q.stores && !validOrder('stores',q.stores,q.first,r.minute)) return false
  const due = benShift(r)
  if (q.ben && (!due || !validOrder('ben',q.ben,due,r.minute))) return false
  return r.view!=='Quarry' || (r.site==='Northlight' && !r.watch?.open && r.echo?.view==='closed')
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
