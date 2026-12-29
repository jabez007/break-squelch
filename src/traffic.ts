import { assess, type Assessment, type Station } from './network.ts'
import { advance, online, type Action, type Region } from './region.ts'
import { explain } from './radioReport.ts'
import { operators, requestIds, requests, stationOf, type RequestId } from './trafficContent.ts'
import { sameWords, type Ticket, type Traffic, type Message } from './trafficRecord.ts'
import { nextWindow } from './schedule.ts'

type Task = { request:RequestId } & (
  { op:'accept'|'receive'|'record'|'send'|'ack'|'hint'|'repeat' } | { op:'write',text:string }
)
export type Operation = Action | Task | 'monitor'

export function stationStatus(r:Region,station:Station) {
  if (station === 'Millcross' || r.direct || r.relay) return 'Two-way'
  const heard = [r.last,r.trial].some(a => a?.reading?.station === station &&
    ['weak-tx','offset','tone'].includes(a.reading.reason))
  return r.heardAt || heard ? 'Heard' : 'Known'
}

function fresh(id:RequestId):Ticket {
  const t = {draft:'',notice:'',messages:[],guided:false,errors:0,round:1}
  return requests[id].discovery === 'link' ? {...t, found:'station log'} : t
}

export function board(r:Region):Traffic {
  return r.traffic ?? {seeds:fresh('seeds'),landing:fresh('landing')}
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
  const ack = t.messages.at(-1)?.ack
  return ack ? nextWindow(stationOf(requests[id].from),ack.minute) : undefined
}

function support(t:Ticket) {
  if (t.guided) return 'guided' as const
  return t.errors ? 'feedback' as const : 'independent' as const
}

function stamp(r:Region,s:Assessment,t:Ticket):Message['received'] {
  const {antenna,placement,watts,khz} = r.rig
  return {minute:r.minute,site:r.site,khz,via:s.via,antenna,placement,watts,support:support(t)}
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
    case 'recorded': return sameWords(t.messages.at(-1)!.content,t.draft) ? {...t,notice:copyChecked} : t
    case 'sent': return {...t,notice:awaitingAck}
    default: return t
  }
}

export function refreshStation(previous:Region,next:Region):Region {
  if (!next.traffic) return next
  if (next.rig === previous.rig && next.site === previous.site && next.minute === previous.minute
      && online(next) === online(previous)) return next
  const traffic = {...next.traffic}
  for (const id of requestIds) traffic[id] = refreshNotice(traffic[id])
  return {...next,traffic}
}

function record(t:Ticket,m:Message,minute:number):Ticket {
  if (!sameWords(m.content,t.draft)) return retry(t,'Check your copy against the received words, including the count and place.')
  const copy = {minute,text:t.draft.trim(),support:support(t)}
  return {...t, messages:[...t.messages.slice(0,-1),{...m,copy}], errors:0,
    notice:copyChecked}
}

function sent(t:Ticket,m:Message,path:Message['received']):Ticket {
  return {...t, messages:[...t.messages.slice(0,-1),{...m,sent:path}],draft:'',errors:0,
    notice:awaitingAck}
}

function acknowledge(id:RequestId,t:Ticket,m:Message,ack:Message['received']):Ticket {
  const messages = [...t.messages.slice(0,-1),{...m,ack}]
  const replies = requests[id].replies
  const receipt = operators[m.recipient].name + ' · “Northlight, copy complete.” '
  if (messages.length === 1 && replies) {
    const content = replies[(t.round-1) % replies.length]
    messages.push({origin:m.recipient,recipient:m.origin,content,received:ack})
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
    const content = rule.texts[(t.round-1) % rule.texts.length]
    return {...t,messages:[{origin:rule.from,recipient:rule.to,content,received:path}],
      notice:'Traffic received. Copy the words exactly.',errors:0}
  }
  return op === 'send' ? sent(t,m,path) : acknowledge(id,t,m,path)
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
  if (a.op === 'hint') return {...t,guided:true}
  if (a.op === 'write') return stage === 'received' || stage === 'recorded'
    ? {...t,draft:a.text.slice(0,90),notice:''} : t
  return exchange(r,t,a.request,a.op)
}

function exchange(r:Region,t:Ticket,id:RequestId,op:'receive'|'record'|'send'|'ack'):Ticket {
  const stage = phase(t)
  const m = t.messages.at(-1)
  switch (op) {
    case 'record': return stage === 'received' ? record(t,m!,r.minute) : t
    case 'receive': return stage === 'accepted' ? overAir(r,id,t,op) : t
    case 'ack': return stage === 'sent' ? overAir(r,id,t,op) : t
    case 'send':
      if (stage !== 'recorded') return t
      if (!sameWords(m!.content,t.draft)) return retry(t,'Outgoing text differs from the verified copy. Check every word.')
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
  const transmit = action.op === 'send' || action.op === 'ack'
    || (action.op === 'receive' && requests[action.request].directOnly)
  // Listening and editing a draft cannot establish a new two-way contact.
  const station = transmit && phase(next) !== phase(previous) ? advance(r,'call') : r
  return {...station,traffic:{...traffic,[action.request]:next}}
}

export function dispatch(r:Region,a:Operation):Region {
  if (r.echo && r.echo.view !== 'closed') return r
  if (a === 'monitor') return r.completedAt && r.view === 'radio' ? discover(r,false) : r
  if (typeof a === 'object' && 'request' in a) return work(r,a)
  const next = refreshStation(r,advance(r,a))
  if (!next.completedAt) return next
  if (a === 'call') return discover(next,true)
  if (a === 'manual' && next.traffic) {
    const {seeds,landing} = next.traffic
    const guide = (t:Ticket) => t.accepted && phase(t) !== 'complete' ? {...t,guided:true} : t
    return {...next,traffic:{seeds:guide(seeds),landing:guide(landing)}}
  }
  return next
}

export function followUps(r:Region) {
  const last = r.last
  if (!r.traffic || last?.reading?.reason !== 'contact') return []
  return requestIds.flatMap(id => {
    const t = r.traffic![id]
    const final = (t.first ?? t.messages).at(-1)
    if (!final?.ack || last.minute < final.ack.minute || last.reading?.station !== stationOf(final.recipient)) return []
    return [operators[final.recipient].name + ' · “' + requests[id].followUp + '”']
  })
}
