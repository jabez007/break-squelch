import { wording } from './reception.ts'
import { stationOf } from './trafficContent.ts'

export const netInvitation = 'Nia at net control. Exercise net open. Stations with traffic, check in.'
export const drillReadback = 'KEEP NORTH RAMP CLEAR'
export const assignments = {
  watch:{load:24,limit:20,fault:'feeder',priority:wording('watch'),routine:'TWO LAMPS READY'},
  drill:{load:36,limit:10,fault:'antenna',priority:wording('drill'),routine:'THREE CRATES READY'},
} as const
export type Scenario = keyof typeof assignments

// Each spoke has its own listening window. Northlight keeps custody between windows.
export const roster = {
  check: {peer:'nia',label:'Check in with net control',reply:'Riverbend accepts check-in. Nia assigns priority traffic for Millcross.'},
  receipt: {peer:'nia',label:'Read back and accept traffic',reply:'Nia confirms your readback. Take control for the next round.'},
  open: {peer:'rowan',label:'Open the local net and call for check-ins',reply:'Local net open. Rowan checks in with routine traffic for Riverbend.'},
  hold: {peer:'rowan',label:'Direct Millcross to stand by',reply:'Rowan standing by. Pass priority first.'},
  relay: {peer:'rowan',label:'Relay the priority copy',reply:'Priority sent. Awaiting an acknowledgment.'},
  ack: {peer:'rowan',label:'Request a readback',reply:'Rowan reads back the priority message correctly.'},
  release: {peer:'rowan',label:'Recognize Millcross for routine traffic',reply:'Rowan sends a short status report for Riverbend.'},
  routine: {peer:'nia',label:'Report delivery and relay routine traffic',reply:'Nia acknowledges both the delivery report and routine message.'},
  close: {peer:'nia',label:'Identify and close the net',reply:'Riverbend copies the close. Channel released.'},
} as const
export type Call = keyof typeof roster
export const steps = ['power','match','check','copy','receipt','open','hold','relay','ack','release','routine','close','file'] as const
export type Duty = typeof steps[number]
export function isCall(duty:Duty):duty is Call {
  return duty in roster
}
export function destination(call:Call) {
  return stationOf(roster[call].peer)
}
export const hints:Record<Duty,string> = {
  power:'Isolate the damaged pack. Divide DC watts by 12 for the required amperes. Use the specified fuse, clear site and a short duty cycle.',
  match:'A good load directly on the bridge tests the source. Put it at the far end too. If the mismatch remains, suspect the feeder. If it clears, suspect the antenna.',
  check:'Try the Riverbend memory, FM, simplex, low squelch and a mast vertical at 5 W. Wait for Riverbend, listen and yield to any traffic. Identify as Northlight.',
  copy:'Mark doubtful words. Ask Nia for a repeat on a clear two-way channel. Check the action and location.',
  receipt:'Read the checked copy back to Riverbend while Nia is on watch.',
  open:'Book Millcross. Use its memory, FM and simplex. Identify and open your net.',
  hold:'Rowan has routine traffic. Ask Millcross to wait while you handle the priority message.',
  relay:'Send your checked copy to Millcross before taking routine traffic.',
  ack:'A transmission alone leaves delivery open. Ask Rowan for a readback.',
  release:'Give Rowan the floor now that the priority copy is confirmed.',
  routine:'Retune for Riverbend and book its next window. Relay the routine report and delivery confirmation.',
  close:'Identify and release the channel with Riverbend.',
  file:'Use the Millcross priority readback time in the log, not the transmit time.',
}
