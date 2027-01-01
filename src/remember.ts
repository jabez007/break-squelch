import { z } from 'zod'
import { recordId, relationship, type RecordId } from './investigation.ts'
import { localTime, nextWindow, simplexOnly } from './schedule.ts'
import type { Region } from './region.ts'
import type { Echo } from './echoRecord.ts'
import type { DialogueReply } from './encounters.ts'

const time = z.int().nonnegative()
const lead = z.enum(['mill','network','records','look'])
type Lead = z.infer<typeof lead>
const pair = z.tuple([recordId,recordId])
export const notebook = z.strictObject({
  lead:z.strictObject({id:lead,minute:time}).optional(),
  request:time.optional(), copies:time.optional(),
  question:z.strictObject({links:pair,minute:time}).optional(),
  reference:time.optional(), shelf:time.optional(),
  blank:z.strictObject({id:z.enum(['later','talk']),minute:time}).optional(),
  reflection:time.optional(),
  plan:z.strictObject({minute:time,site:z.enum(['Northlight','Ridge']).optional()}).optional(),
})
export type Inquiry = {lead:Lead} | {question:[RecordId,RecordId]} |
  {note:'request'|'copies'|'reference'|'shelf'|'later'|'talk'|'reflect'|'plan'}

const replies:(DialogueReply<Lead> & {question:string})[] = [
  {id:'mill',question:'Where did the requests go?',label:'Rowan remembers acknowledgments, then waiting for a truck.',line:'I can look for a date or a name. I won’t be able to tell you why a truck didn’t come.'},
  {id:'network',question:'Which services failed?',label:'Why did the network stop working?',line:'Which service? There were days when one part worked and another didn’t. Try the duty register. The reader’s been buzzing all week.'},
  {id:'records',question:'Which records survived?',label:'I heard you kept the old records.',line:'Some. We have an index, but not everything that used to be in it. Start with the ledger on loan from Quarry.'},
  {id:'look',question:'What can we find here?',label:'I just wanted to see the place.',line:'Here, sit by the window. Mind the mug. We keep the public manuals on that shelf.'},
]
export function leads(r:Region) {
  return replies.filter(l=>l.id!=='mill' || r.neighbors?.memory)
}

export function selectedLead(r:Region) {
  return leads(r).find(l=>l.id===r.echo?.book.lead?.id)
}

export function seedComparison(r:Region) {
  const n = r.neighbors
  const pickup = n?.loaded ? ' Pickup witnessed '+localTime(n.loaded)+'.' : ''
  const delivery = n?.receipt ? ' Riverbend signed for four. Tally checked '+localTime(n.receipt)+'.' : ' Delivery unverified.'
  return 'Six offered. Four requested. Two retained.'+pickup+delivery
}

export const notes = {
  request:'Quarry asked for spares on D+14. No matching receipt here. Did the request reach anyone? Did the spares arrive?',
  copies:'The duty register and its marked carbon carry one report. Keep both, count one source.',
  reflection:'Ev and Quarry exchanged reports on D+3. Later Ev paused the relay to save power. We don’t know what another choice would have changed.',
}
export const reference = 'Bellweather public shelf · Receiver bench card. Keep the input gain fixed. Change one thing, measure again and write down both readings.'
export function verifiedRoute(r:Region) {
  return r.neighbors?.fallback ?? r.direct
}

export function handoverRoute(r:Region) {
  const proof = verifiedRoute(r)
  if (proof) return ' You’ve got another route to try from '+proof.site+'.'
  const limit = r.neighbors?.limit
  if (limit) return ' That signal was too weak from '+limit.site+'. Try another position before you count on it.'
  return r.echo?.book.plan || r.neighbors?.plan ? ' We still need to test that second path.' : ''
}

// The filing time stays in the journal. The working card follows the next watch.
export function planText(r:Region) {
  const round = nextWindow('Riverbend',r.minute)
  const direct = simplexOnly(round)
  const proof = verifiedRoute(r)
  const when = 'Riverbend round · '+localTime(round)+(direct ? ' · simplex only' : '')
  if (proof) return when+' · Try simplex from '+proof.site+(direct ? '.' : ' if Alder goes quiet.')
  if (r.neighbors?.limit) return when+' · Weak simplex signal. Try another position or wait for another round.'
  return when+' · Simplex test pending.'+(direct ? ' Try direct or wait for the next round.' : '')
}

function sources(e:Echo,minute:number,...ids:RecordId[]) {
  return ids.every(id=>e.records.some(a=>a.id===id && a.minute<=minute))
}

export function inquire(e:Echo,r:Region,a:Inquiry) {
  const {minute} = r
  const b = e.book
  const archive = e.view === 'archive'
  if ('lead' in a) {
    const lead = leads(r).find(l=>l.id===a.lead)
    if (archive && lead && b.lead?.id!==a.lead) b.lead = {id:a.lead,minute}
    return
  }
  if ('question' in a) {
    const [left,right] = a.question
    if (relationship(left,right)==='unknown' && sources(e,minute,left,right)) b.question = {links:[left,right],minute}
    return
  }
  if (archive) {
    if (a.note==='request' && sources(e,minute,'clue.e06')) b.request ??= minute
    if (a.note==='copies' && sources(e,minute,'clue.e07','copy.e07')) b.copies ??= minute
    if (a.note==='reference') b.reference ??= minute
    return
  }
  if (e.visited) atDesk(e,r,a.note)
}

function atDesk(e:Echo,r:Region,note:Extract<Inquiry,{note:string}>['note']) {
  const b = e.book
  const minute = r.minute
  if (note==='shelf' && b.reference) b.shelf ??= minute
  if (note==='later' && !b.blank) b.blank = {id:'later',minute}
  if (note==='talk' && b.blank?.id!=='talk' && sources(e,minute,'clue.e09')) b.blank = {id:'talk',minute}
  if (b.blank?.id!=='talk') return
  if (note==='reflect' && sources(e,minute,'clue.e06')) b.reflection ??= minute
  if (note==='plan') {
    const site = verifiedRoute(r)?.site
    b.plan = site ? {site,minute} : {minute}
  }
}

export function validBook(r:Region,e:Echo) {
  const b = e.book
  for (const fact of Object.values(b)) {
    const at = typeof fact==='number' ? fact : fact.minute
    if (!e.visited || at < e.visited || at > r.minute) return false
  }
  if (b.lead?.id==='mill' && (!r.neighbors?.memory || r.neighbors.memory>b.lead.minute)) return false
  if (b.request && !sources(e,b.request,'clue.e06')) return false
  if (b.copies && !sources(e,b.copies,'clue.e07','copy.e07')) return false
  const q = b.question
  if (q && (relationship(...q.links)!=='unknown' || !sources(e,q.minute,...q.links))) return false
  if (b.shelf && (!b.reference || b.shelf<b.reference+45)) return false
  return validReflection(r,e)
}

function validReflection(r:Region,e:Echo) {
  const {blank,plan,reflection} = e.book
  if (blank && blank.minute<e.visited!+45) return false
  if (blank?.id!=='talk') return !plan && !reflection
  if (!sources(e,blank.minute,'clue.e09')) return false
  if (reflection && (reflection<blank.minute || !sources(e,reflection,'clue.e06'))) return false
  if (!plan) return true
  if (plan.minute<blank.minute) return false
  return !plan.site || [r.neighbors?.fallback,r.direct].some(proof=>
    !!proof && proof.site===plan.site && proof.minute<=plan.minute)
}
