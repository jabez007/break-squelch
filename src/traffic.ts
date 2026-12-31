import { appointment } from './home.ts'
import { assess, type Assessment, type Station } from './network.ts'
import { advance, blockedAtDepot, online, type Action, type Region } from './region.ts'
import { explain } from './radioReport.ts'
import { capture, clarify, missing, readbackMatches, transcript } from './reception.ts'
import { scriptFor, operators, requestIds, requests, stationOf, type RequestId } from './trafficContent.ts'
import { type Ticket, type Traffic, type Message } from './trafficRecord.ts'
import { supportLevel } from './learning.ts'
import { nextWindow } from './schedule.ts'

type Task = { request:RequestId } & (
  { op:'accept'|'receive'|'record'|'send'|'ack'|'hint'|'repeat'|'clarify'|'reveal' } | { op:'write',text:string }
)
export type Operation = Action | Task | 'monitor'

export function stationStatus(r:Region,station:Station) {
  if (station === 'Millcross' || r.direct || r.relay) return 'Two-way'
  return r.heardAt ? 'Heard' : 'Known'
}

function fresh(id:RequestId):Ticket {
  const t = {draft:'',notice:'',messages:[],guided:false,errors:0,round:1}
  return requests[id].discovery === 'link' ? {...t, found:'station log'} : t
}

export function board(r:Region):Required<Traffic> {
  const existing = r.traffic ?? {seeds:fresh('seeds'),landing:fresh('landing')}
  return {...existing,gate:existing.gate ?? fresh('gate')}
}

export function phase(t:Ticket) {
  if (!t.found) return 'undiscovered'
  if (!t.accepted) return 'available'
  const last = t.messages.at(-1)
  if (!last) return 'accepted'
  if (last.ack) return 'complete'
  if (last.sent) return 'sent'
  return last.copy ? 'recorded' : 'received'
}

export function nextRound(id:RequestId,t:Ticket) {
  if (id === 'gate') return
  const ack = t.messages.at(-1)?.ack
  return ack ? nextWindow(stationOf(requests[id].from),ack.minute) : undefined
}

function stamp(r:Region,s:Assessment,t:Ticket):Message['received'] {
  const {antenna,placement,watts,khz} = r.rig
  return {minute:r.minute,site:r.site,khz,via:s.via,antenna,placement,watts,support:supportLevel(t.guided,t.errors > 0)}
}

function retry(t:Ticket,notice:string) {
  return {...t,errors:t.errors+1,notice}
}

const copyChecked = 'Copy checked. Verify the outgoing text and call the addressed station.'
const awaitingAck = 'Sent. Stay on this channel for acknowledgment, or call again on a later watch.'

// A refusal describes the previous radio setup. Keep the recorded progress and any editing feedback.
function refreshNotice(t:Ticket):Ticket {
  if (!t.notice) return t
  switch (phase(t)) {
    case 'accepted': return {...t,notice:''}
    case 'recorded': return readbackMatches(t.messages.at(-1)!.content,t.draft) ? {...t,notice:copyChecked} : t
    case 'sent': return {...t,notice:awaitingAck}
    default: return t
  }
}

export function refreshStation(previous:Region,next:Region):Region {
  if (!next.traffic) return next
  if (next.rig === previous.rig && next.site === previous.site && next.minute === previous.minute
      && online(next) === online(previous)) return next
  const traffic = board(next)
  for (const id of requestIds) traffic[id] = refreshNotice(traffic[id])
  return {...next,traffic}
}

function checkOrigin(r:Region,m:Message) {
  const s = assess(r.rig,r.site,r.minute,online(r))
  if (s.station !== stationOf(m.origin)) return 'Return to '+stationOf(m.origin)+' for a readback or repeat.'
  if (m.origin === 'landing' && s.via) return 'The landing watch only answers on simplex.'
  return s.reason === 'contact' ? s : explain(s)
}

function recover(r:Region,t:Ticket,id:RequestId,guide:boolean):Ticket {
  if (phase(t) !== 'received') return t
  const m = t.messages.at(-1)!
  const script = scriptFor(id,t.round,t.messages.length===2)
  if (!m.rx || m.rx.recovery || (guide && !missing(script,m.rx))) return t
  const signal = guide ? undefined : checkOrigin(r,m)
  if (typeof signal === 'string') return {...t,notice:signal}
  const rx = clarify(m.rx,r.minute,signal)
  const content = transcript(script,rx)
  return {...t,guided:guide || t.guided,messages:[...t.messages.slice(0,-1),{...m,rx,content}],
    notice:guide ? 'Guided reveal. The original recording has not changed.' : 'Repeat received from '+stationOf(m.origin)+'. Check the missing detail before reading back.'}
}

function record(r:Region,t:Ticket,m:Message):Ticket {
  if (m.content.includes('[unclear]')) return retry(t,'Incomplete copy. Ask the sender to repeat before reading back.')
  if (!readbackMatches(m.content,t.draft)) return retry(t,'Check your copy. Verify the quantities, place and timing. Resolve every question mark.')
  const signal = checkOrigin(r,m)
  if (typeof signal === 'string') return {...t,notice:signal}
  const copy = {minute:r.minute,text:t.draft.trim(),support:supportLevel(t.guided,t.errors > 0)}
  return {...t,draft:m.content,messages:[...t.messages.slice(0,-1),{...m,copy}],errors:0,
    notice:copyChecked}
}

function sent(t:Ticket,m:Message,path:Message['received']):Ticket {
  return {...t, messages:[...t.messages.slice(0,-1),{...m,sent:path}],draft:'',errors:0,
    notice:awaitingAck}
}

function acknowledge(id:RequestId,t:Ticket,m:Message,ack:Message['received'],signal:Assessment):Ticket {
  const messages = [...t.messages.slice(0,-1),{...m,ack}]
  const replies = requests[id].replies
  const receipt = operators[m.recipient].name + ' · “Northlight, copy complete.” '
  if (messages.length === 1 && replies) {
    const rx = capture(signal)
    const content = transcript(scriptFor(id,t.round,true),rx)
    messages.push({origin:m.recipient,recipient:m.origin,content,received:ack,rx})
    return {...t,messages,errors:0,notice:receipt + 'Record the reply for the originating station.'}
  }
  return {...t,messages,notice:receipt + requests[id].outcome}
}

function overAir(r:Region,id:RequestId,t:Ticket,op:'receive'|'send'|'ack'):Ticket {
  const rule = requests[id]
  const m = t.messages.at(-1)
  const target = stationOf(m?.recipient ?? rule.from)
  const s = assess(r.rig,r.site,r.minute,online(r))
  if (s.station !== target) return retry(t,'This traffic is for ' + target + '. Check the station memory.')
  if (rule.directOnly && !m && s.via) return retry(t,'The landing watch needs a direct two-way check on Riverbend simplex.')
  if (s.reason !== 'contact' && !(op === 'receive' && !rule.directOnly && s.heard)) {
    if (!s.active || s.reason === 'offline') return {...t,notice:explain(s)}
    return retry(t,explain(s))
  }
  const path = stamp(r,s,t)
  if (!m) {
    const rx = capture(s)
    const content = transcript(scriptFor(id,t.round),rx)
    return {...t,messages:[{origin:rule.from,recipient:rule.to,content,received:path,rx}],
      notice:'Traffic received. Read back to the sender before changing channels.',errors:0}
  }
  return op === 'send' ? sent(t,m,path) : acknowledge(id,t,m,path,s)
}

function take(t:Ticket,id:RequestId,minute:number,repeat:boolean):Ticket {
  if (!repeat) return phase(t) === 'available' ? {...t,accepted:minute} : t
  const due = nextRound(id,t)
  if (!due || minute < due) return t
  return {...fresh(id),found:t.found,accepted:minute,first:t.first ?? t.messages,round:t.round+1}
}

function handle(r:Region,t:Ticket,a:Task):Ticket {
  const stage = phase(t)
  if (a.op === 'accept' || a.op === 'repeat') return take(t,a.request,r.minute,a.op === 'repeat')
  if (stage === 'complete' || !t.accepted) return t
  if (a.op === 'clarify' || a.op === 'reveal') return recover(r,t,a.request,a.op === 'reveal')
  if (a.op === 'hint') return {...t,guided:true}
  if (a.op === 'write') return stage === 'received' || stage === 'recorded'
    ? {...t,draft:a.text.slice(0,90),notice:''} : t
  return exchange(r,t,a.request,a.op)
}

function exchange(r:Region,t:Ticket,id:RequestId,op:'receive'|'record'|'send'|'ack'):Ticket {
  const stage = phase(t)
  const m = t.messages.at(-1)
  switch (op) {
    case 'record': return stage === 'received' ? record(r,t,m!) : t
    case 'receive': return stage === 'accepted' ? overAir(r,id,t,op) : t
    case 'ack': return stage === 'sent' ? overAir(r,id,t,op) : t
    case 'send':
      if (stage !== 'recorded') return t
      if (!readbackMatches(m!.content,t.draft)) return retry(t,'Outgoing text differs from the verified copy. Check the quantities and destination.')
      return overAir(r,id,t,op)
  }
}

function discover(r:Region,conversation:boolean):Region {
  const s = assess(r.rig,r.site,r.minute,online(r))
  if (!s.heard) return r
  const traffic = board(r)
  const found = conversation && s.reason === 'contact' ? 'conversation' : 'radio'
  const heard = requestIds.filter(id => !traffic[id].found && stationOf(requests[id].from) === s.station)
  if (!heard.length) return r
  const next = {...traffic}
  for (const id of heard) next[id] = {...traffic[id],found}
  return {...r,traffic:next}
}

function work(r:Region,action:Task):Region {
  if (!r.completedAt || r.view !== 'radio') return r
  const traffic = board(r)
  const previous = traffic[action.request]
  const next = handle(r,previous,action)
  if (next === previous) return r
  const transmit = action.op === 'send' || action.op === 'ack' || action.op === 'record'
    || (action.op === 'receive' && requests[action.request].directOnly)
  // Listening and editing a draft cannot establish a new two-way contact.
  const answered = action.op === 'clarify' && previous.messages !== next.messages
  const station = answered || (transmit && phase(next) !== phase(previous)) ? advance(r,'call') : r
  return {...station,traffic:{...traffic,[action.request]:next}}
}

// A traffic receipt also logs a two-way path. Only a deliberate call takes Rowan’s round.
function finishCall(r:Region) {
  const reading = r.last?.reading
  const checkIn = r.site === 'Northlight' && reading?.station === 'Millcross'
    && reading.reason === 'contact' && appointment(r).ready
  const station = checkIn ? {...r,home:{...r.home,checkIn:r.minute}} : r
  return r.completedAt ? discover(station,true) : station
}

export function dispatch(r:Region,a:Operation):Region {
  if (blockedAtDepot(r,a)) return r
  if (r.watch?.open || (r.echo && r.echo.view !== 'closed')) return r
  if (a === 'monitor') return r.completedAt && r.view === 'radio' ? discover(r,false) : r
  if (typeof a === 'object' && 'request' in a) return work(r,a)
  const next = refreshStation(r,advance(r,a))
  if (a === 'call') return finishCall(next)
  if (!next.completedAt) return next
  if (a === 'manual' && next.traffic) {
    const {seeds,landing,gate} = board(next)
    const guide = (t:Ticket) => t.accepted && phase(t) !== 'complete' ? {...t,guided:true} : t
    return {...next,traffic:{seeds:guide(seeds),landing:guide(landing),gate:guide(gate)}}
  }
  return next
}

export function followUps(r:Region) {
  const last = r.last
  if (!r.traffic || last?.reading.reason !== 'contact') return []
  return requestIds.flatMap(id => {
    const t = r.traffic![id]
    if (!t) return []
    const final = (t.first ?? t.messages).at(-1)
    if (!final?.ack || last.minute < final.ack.minute || last.reading.station !== stationOf(final.recipient)) return []
    return [operators[final.recipient].name + ' · “' + requests[id].followUp + '”']
  })
}
