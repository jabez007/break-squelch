import { scheduled, simplexOnly, nextWindow } from './schedule.ts'
export { scheduled, nextWindow } from './schedule.ts'

export const millcross = { khz: 146520, mode: 'FM' } as const
export const riverbend = 146550
export const band = { low:146300, high:147000, step:5 }
export const repeater = { input: 146340, output: 146940, tone: 100 as const }
const relay = { station:'Riverbend', khz:repeater.output, via:true } as const
export const channels = [
  { station: 'Millcross', khz: millcross.khz, via: false },
  { station: 'Riverbend', khz: riverbend, via: false },
  relay,
] as const
export type Station = typeof channels[number]['station']
export type Location = 'Northlight' | 'Ridge'
export interface Rig {
  khz: number
  mode: 'FM' | 'AM'
  squelch: number
  offset: -600 | 0 | 600
  tone: 0 | 88.5 | 100
  watts: 0.25 | 1 | 5
  antenna: 'whip' | 'vertical' | 'beam'
  placement: 'low' | 'mast'
}
export const initialRig: Rig = {
  khz: riverbend, mode: 'FM', squelch: 2, offset: 0, tone: 0,
  watts: 1, antenna: 'whip', placement: 'low',
}

// Local coordinates in km east and north. Heights in metres above a common datum.
export const sites = {
  Northlight: { x:0, y:0, ground:180 },
  Ridge: { x:0, y:17.6, ground:415 },
  Alder: { x:0, y:18, ground:425 },
  Millcross: { x:-6, y:0, ground:145 },
  Riverbend: { x:15, y:20, ground:155 },
}
type Site = keyof typeof sites
const fixed = {
  Millcross: { height:8, gain:2, watts:5 },
  Riverbend: { height:8, gain:2, watts:5 },
  Alder: { height:16, gain:4, watts:10 },
}

// Dominant terrain sample at mid-path for each pair. Reciprocal in both directions.
const terrain = {
  Northlight: { Millcross:115, Riverbend:400, Alder:246 },
  Ridge: { Millcross:220, Riverbend:211, Alder:418 },
  Alder: { Millcross:219, Riverbend:210 },
}

export function freeSpace(khz: number, km: number) {
  return 32.45 + 20 * Math.log10(khz / 1000) + 20 * Math.log10(km)
}

function knifeEdge(clearance: number, km: number, khz: number) {
  const wavelength = 299792.458 / khz
  const v = -clearance * Math.sqrt(8 / (wavelength * km * 1000))
  if (v <= -0.78) return 0
  return Math.max(0, 6.9 + 20 * Math.log10(Math.hypot(v - 0.1, 1) + v - 0.1))
}

function portable(rig: Rig, site: Location, target: Site) {
  // The beam is fixed towards Riverbend. The mast clears the shack walls.
  const beam = target === 'Riverbend' ? 7 : -5
  const gain = { whip:-3, vertical:2, beam }[rig.antenna]
  const raised = rig.placement === 'mast'
  const loss = raised ? 2 : site === 'Northlight' ? 16 : 0
  return { height: raised ? 12 : 2, gain: gain - loss, watts:rig.watts }
}

interface Equipment { height: number, gain: number, watts: number }

function path(a: Site, b: Site, peak: number, left: Equipment, right: Equipment, khz: number) {
  const start = sites[a]
  const end = sites[b]
  const km = Math.hypot(start.x - end.x, start.y - end.y)
  const from = start.ground + left.height
  const to = end.ground + right.height
  const clearance = (from + to) / 2 - peak
  const obstruction = knifeEdge(clearance, km, khz)
  const loss = freeSpace(khz, km) + obstruction + 9
  const dbm = 10 * Math.log10(left.watts * 1000) + left.gain + right.gain - loss
  return { a, b, km, from, to, peak, clearance, obstruction, dbm }
}

const floor = -100
export function signalLevel(dbm: number) {
  return Math.min(9, Math.max(0, Math.floor((dbm - floor) / 4) + 3))
}

function paths(rig: Rig, site: Location, channel: typeof channels[number]) {
  const { station, via, khz } = channel
  const peer = via ? 'Alder' : station
  const radio = portable(rig, site, peer)
  const peak = terrain[site][peer]
  const up = path(site, peer, peak, radio, fixed[peer], via ? repeater.input : khz)
  const down = path(peer, site, peak, fixed[peer], radio, khz)
  // The fixed Riverbend station clears both legs today. A low-power field station
  // behind a ridge could lose either leg while Northlight still hears Alder.
  const remote = via ? {
    up: path(station, 'Alder', terrain.Alder[station], fixed[station], fixed.Alder, repeater.input),
    down: path('Alder', station, terrain.Alder[station], fixed.Alder, fixed[station], repeater.output),
  } : null
  return { up, down, remote }
}

function reception(rig: Rig, signal: ReturnType<typeof monitor>) {
  const { via, online, active, khz, down, remote, level } = signal
  if (rig.khz === repeater.input) return 'input'
  if (rig.khz !== khz) return 'detuned'
  if (via && !online) return 'offline'
  if (signal.restricted) return 'simplex-only'
  if (!active) return 'quiet'
  if (rig.mode !== 'FM') return 'mode'
  if (remote && remote.up.dbm < floor) return 'remote'
  if (down.dbm < floor) return 'weak-rx'
  if (rig.squelch > level) return 'muted'
  return null
}

function transmission(rig: Rig, via: boolean, legs: ReturnType<typeof paths>) {
  if (rig.khz + rig.offset !== (via ? repeater.input : rig.khz)) return 'offset'
  if (via && rig.tone !== repeater.tone) return 'tone'
  if (legs.up.dbm < floor) return 'weak-tx'
  if (legs.remote && legs.remote.down.dbm < floor) return 'remote'
  return 'contact'
}

// The same calculation powers the receiver, the path plot and a two-way attempt.
// Only the RF installation state enters here. No mission or dialogue flags.
function monitor(rig: Rig, site: Location, minute: number, online: boolean) {
  const channel = rig.khz === repeater.input ? relay : channels.reduce((near, c) =>
    Math.abs(rig.khz - c.khz) < Math.abs(rig.khz - near.khz) ? c : near)
  const restricted = channel.via && simplexOnly(minute)
  const active = !restricted && scheduled(channel.station, minute)
  const legs = paths(rig, site, channel)
  const tuned = rig.khz === channel.khz
  const present = tuned && active && (!channel.via || online) && (!legs.remote || legs.remote.up.dbm >= floor)
  const level = present ? signalLevel(legs.down.dbm) : 0
  return { ...legs, ...channel, active, online, level, restricted }
}

export function assess(rig: Rig, site: Location, minute: number, online: boolean) {
  const signal = monitor(rig, site, minute, online)
  const blocked = reception(rig, signal)
  const reason = blocked ?? transmission(rig, signal.via, signal)
  return { ...signal, heard: !blocked, reason } as const
}
export type Assessment = ReturnType<typeof assess>

export function nextWatch(signal:Pick<Assessment,'station'|'via'>, minute:number) {
  const next = nextWindow(signal.station,minute)
  return signal.via && simplexOnly(next) ? nextWindow(signal.station,next) : next
}
