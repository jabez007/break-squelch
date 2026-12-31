import { appointment, dayPart, watchNote, yesterday } from './home.ts'
import { online, type Region } from './region.ts'

// Both sides of the morning conversation use the same physical progress.
function ridgeLead(r:Region) {
  if (r.controller.fixed) {
    const ev = online(r)
      ? 'The controller’s working. Try Riverbend through Alder from this end.'
      : 'The return is fixed. Check the power switch in the ridge cabinet.'
    const rowan = r.direct ? 'You got through direct. Does the repaired relay carry that far too?' : 'How’s that relay doing since the repair?'
    return {ev,rowan}
  }
  if (r.controller.diagnosed) return {
    ev:'You found the open return at Alder. Make sure the supply is off before fitting the spare strap.',
    rowan:'How’s the repair coming along at Alder?',
  }
  if (r.direct?.site === 'Ridge') return {
    ev:'Riverbend heard you from Alder. Let’s see if the relay can get us through from here.',
    rowan:'You got through from Alder. A working relay would help the smaller sets down here.',
  }
  if (r.direct) return {
    ev:'You made it over the ridge direct. Take the meter up and see if Alder can carry the weaker sets.',
    rowan:'You reached Riverbend. We could use that relay for the smaller sets here.',
  }
  if (r.trial) return {
    ev:'You’ve tried the direct path. Let’s see what the meter says up at Alder.',
    rowan:'Any luck finding another way over the ridge?',
  }
  return {
    ev:'Try Riverbend direct. Take the meter if you go up to Alder.',
    rowan:'I can hear you fine. Riverbend keeps dropping out on me. Could you try them?',
  }
}

// An optional signal check uses the regular round and its actual two-way path.
export function millRequest(r:Region) {
  const round = appointment(r)
  return r.home?.reviewed && dayPart(r.minute)==='Morning' && Math.floor(r.minute/1440)%3===0
    && !round.deferred && round.today
}

// Four greetings keep every line in rotation around the three-day mill check.
const greetings = [
  'Just opened the shutters. You’re the first voice in here today.',
  'I’ve put a pencil on a string by the set. Let’s see how long that lasts.',
  'Got you, Northlight. I can hear you over the mill this time.',
  'Copy, Northlight. I like hearing that set come up while the mill’s still quiet.',
]

export function morningReply(r:Region) {
  if (!r.completedAt) {
    const lead = ridgeLead(r)
    return 'Rowan · “Morning, Northlight. '+lead.rowan+'” Ev taps the map. “'+lead.ev+'”'
  }
  if (millRequest(r)) return 'Rowan · “That’s the check I needed. I can hear you from the mill floor. Thanks for waiting.”'
  const receipt = r.traffic?.seeds.messages.at(-1)?.ack
  if (yesterday(r,receipt?.minute)) return 'Rowan · “I’ve still got yesterday’s bag count pinned above the set. Thanks for checking it with me.”'
  const slot = Math.floor(r.minute/1440)%greetings.length
  if (slot===0 && yesterday(r,r.home?.checkIn))
    return 'Rowan · “Good to hear you again this morning. Just opened the shutters.”'
  return 'Rowan · “'+greetings[slot]+'”'
}

export function stationNote(r:Region) {
  if (r.echo?.completedAt) return watchNote(r)
  if (r.completedAt) return 'Back at Northlight. The path through Alder is in your log. Check the traffic desk for calls.'
  if (!r.controller.diagnosed && !r.trial && !r.home?.checkIn && appointment(r).ready)
    return 'The First Morning · Ev slides you a mug. “Let’s see who else is still within reach.” Rowan is listening on Millcross. Leave your name on the work board if you like.'
  if (r.home?.checkIn || r.trial || r.controller.diagnosed) return 'Ev · “'+ridgeLead(r).ev+'”'
  return 'Rowan needs a route to Riverbend. You can try their direct channel from here.'
}
