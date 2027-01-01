import { assess, type Rig } from './network.ts'
import { atStation, online, ridgeMinutes, type Region } from './region.ts'
import { explain } from './radioReport.ts'
import { nextWindow } from './schedule.ts'
import { signed } from './toolkit/book.ts'
import { dispatch, refreshStation } from './traffic.ts'
import { busy, landingReport } from './watch.ts'
import { status } from './quarry.ts'

export interface Closing {
  role:'operate'|'listen'
  exchange?:{minute:number,rig:Rig,online:boolean,level:number}
  answer?:'tea'|'stay'|'tomorrow'
}
export type RoundAction = Closing['role'] | NonNullable<Closing['answer']> | 'next' | 'yield' | 'copy'

function firstRound(r:Region) {
  const log = r.watch?.first ?? r.watch?.current.events
  return nextWindow('Riverbend',log!.at(-1)!.minute)
}

// The landing crew shares Riverbend's site and watch, but only carries a simplex set.
function problem(minute:number,role:Closing['role'],signal:ReturnType<typeof assess>) {
  if (signal.station!=='Riverbend') return 'Find Riverbend on the dial.'
  if (role==='listen' && signal.via) return 'The landing crew uses Riverbend simplex. You need to hear both sides.'
  if (!signal.heard || role==='operate' && signal.reason!=='contact') return explain(signal)
  if (role==='operate' && landingReport(minute,signal)) return 'Frequency in use. The landing report is still on the air.'
  return ''
}

export function closingIssue(r:Region) {
  if (!r.closing || !signed(r) || r.minute<firstRound(r)) return 'Wait for the next watch after your signed shift.'
  return problem(r.minute,r.closing.role,assess(r.rig,r.site,r.minute,online(r)))
}

export function validClosing(r:Region) {
  if (!r.closing) return true
  if (!signed(r)) return false
  const {exchange,answer,role} = r.closing
  if (!exchange) return !answer
  if (exchange.minute<firstRound(r) || exchange.minute>r.minute) return false
  // Only a trip to Alder can change power after a Northlight recording.
  const elapsed = r.minute-exchange.minute
  if (r.site==='Ridge' && elapsed<ridgeMinutes) return false
  if (r.site==='Northlight' && elapsed<2*ridgeMinutes && exchange.online!==online(r)) return false
  const signal = assess(exchange.rig,'Northlight',exchange.minute,exchange.online)
  if (problem(exchange.minute,role,signal) || signal.level!==exchange.level) return false
  const contact = signal.via ? r.relay : r.direct
  return role==='listen' || !!contact && contact.minute<=exchange.minute
}

export function finishRound(r:Region,a:RoundAction):Region {
  if (!signed(r) || !atStation(r) || r.watch?.open || r.toolkit?.active || r.echo?.view!=='closed') return r
  const c = r.closing
  if (c?.answer) return r
  if (a==='tea' || a==='stay' || a==='tomorrow') return c?.exchange ? {...r,closing:{...c,answer:a}} : r
  if (c?.exchange) return r
  if (a==='listen' || a==='operate') return {...r,closing:{role:a}}
  if (!c) return r
  if (a==='yield') return c.role==='operate' && busy(r) ? refreshStation(r,{...r,minute:r.minute+1}) : r
  if (a==='next') return refreshStation(r,{...r,minute:nextWindow('Riverbend',r.minute)})
  if (closingIssue(r)) return r
  const next = c.role==='operate' ? dispatch(r,'call') : r
  const {minute,rig} = r
  const {level} = assess(rig,r.site,minute,online(r))
  return {...next,closing:{...c,exchange:{minute,rig,online:online(r),level}}}
}

export function keepsakes(r:Region) {
  const n = r.neighbors
  const notes = ['The repaired mic rests on your signed log. Pins mark Millcross and Riverbend.']
  if (n?.told) notes.push('Your copy of the landing tally has a tick beside Rowan’s name. They know all four arrived.')
  else if (n?.receipt) notes.push('The tally says Riverbend signed for four. Rowan still needs word.')
  else notes.push('The seed card reads “Four for Riverbend, two for the mill.” The receipt line is blank.')
  if (n?.fallback && n.filed) notes.push('Nia’s fallback card carries a tested direct route from '+n.fallback.site+'.')
  else if (n?.limit && n.filed) notes.push('The fallback card records a weak path. A second route still needs a test.')
  if (r.echo?.book.shelf) notes.push('Imani’s bench card lies open beside the meter.')
  if (r.quarry?.stores) notes.push(status(r))
  if (r.quarry?.ben?.filed) notes.push('Ben’s method card covers both branches, right down to the final test.')
  return notes
}
