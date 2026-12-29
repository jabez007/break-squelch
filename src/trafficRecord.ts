import { z } from 'zod'
import { correspondents, frequencies, requests, stationOf, type Correspondent, type RequestId } from './trafficContent.ts'

const minute = z.int().nonnegative()
const support = z.enum(['independent','guided','feedback'])
const text = z.string().min(1).max(90)
const path = z.strictObject({
  minute, site:z.enum(['Northlight','Ridge']), khz:z.int().positive(), via:z.boolean(),
  antenna:z.enum(['whip','vertical','beam']), placement:z.enum(['low','mast']),
  watts:z.literal([0.25,1,5]), support,
})
const message = z.strictObject({
  origin:z.enum(correspondents), recipient:z.enum(correspondents), content:text,
  received:path, copy:z.strictObject({minute,text,support}).optional(),
  sent:path.optional(), ack:path.optional(),
})
const ticket = z.strictObject({
  found:z.enum(['station log','radio','conversation']).optional(),
  accepted:minute.optional(), messages:z.array(message).max(2),
  draft:z.string().max(90), notice:z.string().max(240),
  guided:z.boolean(), errors:z.int().nonnegative(),
  round:z.int().positive(), first:z.array(message).max(2).optional(),
})
export const trafficRecord = z.strictObject({seeds:ticket,landing:ticket})
export type Traffic = z.infer<typeof trafficRecord>
export type Ticket = z.infer<typeof ticket>
export type Message = z.infer<typeof message>

export function sameWords(a:string,b:string) {
  return a.trim().toUpperCase().replace(/\s+/g,' ') === b.trim().toUpperCase().replace(/\s+/g,' ')
}

// Check recorded endpoints, never today's propagation or listening window.
function matches(operator:Correspondent,link:Message['received']) {
  return frequencies(stationOf(operator)).some(c => c.khz === link.khz && c.via === link.via)
}

function addressed(m:Message) {
  return matches(m.origin,m.received) && (!m.sent || matches(m.recipient,m.sent))
    && (!m.ack || matches(m.recipient,m.ack))
}

function consistent(m:Message, earliest:number, now:number) {
  if (!addressed(m) || (m.sent && !m.copy) || (m.ack && !m.sent)) return false
  if (m.copy && !sameWords(m.content,m.copy.text)) return false
  let previous = earliest
  for (const step of [m.received,m.copy,m.sent,m.ack]) {
    if (!step) continue
    if (step.minute < previous || step.minute > now) return false
    previous = step.minute
  }
  return true
}

function validExchange(id:RequestId, messages:Message[], start:number, now:number) {
  const rule = requests[id]
  const [out,back] = messages
  if (!out) return true
  if (out.origin !== rule.from || out.recipient !== rule.to || !consistent(out,start,now)) return false
  if (rule.directOnly && out.received.via) return false
  if (!back) return !(out.ack && rule.replies)
  return !!rule.replies && !!out.ack && back.origin === rule.to && back.recipient === rule.from
    && back.received.minute === out.ack.minute && consistent(back,out.ack.minute,now)
}

function validDiscovery(id:RequestId,t:Ticket) {
  if (requests[id].discovery === 'link') return t.found === 'station log'
  return t.found !== 'station log'
}

export function validTicket(id:RequestId,t:Ticket,start:number,now:number) {
  if (!validDiscovery(id,t)) return false
  if (t.first) {
    const end = t.first.at(-1)?.ack
    if (!end || t.round < 2 || !validExchange(id,t.first,start,now)) return false
    start = end.minute
  } else if (t.round !== 1) return false
  if (t.accepted === undefined) return !t.messages.length && !t.draft && !t.first
  if (!t.found || t.accepted < start || t.accepted > now) return false
  return validExchange(id,t.messages,t.accepted,now)
}
