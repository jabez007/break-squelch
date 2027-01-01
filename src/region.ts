import type { Closing } from './closing.ts'
import type { Quarry } from './quarry.ts'
import { town, type Neighbors, type Town } from './settlementRecord.ts'
import { atHome, isHomeAction, type Home, type HomeAction } from './home.ts'
import type { Toolkit } from './toolkit/book.ts'
import type { Watch } from './watchRecord.ts'
import type { Echo } from './echoRecord.ts'
import type { Traffic } from './trafficRecord.ts'
import { localTime } from './schedule.ts'
import { assess, initialRig, nextWatch, nextWindow, type Rig, type Location, type Assessment } from './network.ts'
import { circuit, newController, repair, type Controller, type Repair } from './controller.ts'
import { operate, startBench, type Bench, type BenchAction } from './bench.ts'
import { supportLevel, type Support } from './learning.ts'

export const ridgeMinutes = 30
type Prediction = 'stronger' | 'weaker'
interface Attempt {
  rig: Rig
  minute: number
  site: Location
  online: boolean
  support: Support
  reading: Pick<Assessment,'station' | 'via' | 'reason'> & { dbm:number, obstruction:number }
}

export interface Region {
  minute: number
  site: Location
  view: Town | 'Quarry' | 'shack' | 'depot' | 'radio' | 'repair' | 'lab'
  rig: Rig
  lab: Bench
  controller: Controller
  guided: boolean
  missed: boolean
  prediction: { choice: Prediction, before: number, after: number } | null
  trial: Attempt | null
  direct: Attempt | null
  relay: Attempt | null
  last: Attempt | null
  completedAt: number | null
  heardAt?: number
  traffic?: Traffic
  echo?: Echo
  watch?: Watch
  toolkit?: Toolkit
  home?: Home
  closing?: Closing
  quarry?: Quarry
  neighbors?: Neighbors
}

export type Action = HomeAction | Equipment | 'travel' | 'radio' | 'workbench' | 'call' | 'wait' | 'manual'
type Equipment = Repair | 'reset-lab'
  | { tune: Partial<Rig> } | { predict: Prediction } | { lab: BenchAction }

export function startRegion(minute: number, lab = startBench('Fuse')): Region {
  return {
    minute:nextWindow('Riverbend',minute), site:'Northlight', view:'radio', rig:{...initialRig},
    controller:newController(), lab, guided:false, missed:false,
    trial:null, direct:null, relay:null, last:null, prediction:null, completedAt:null,
  }
}

export function online(r: Region) {
  return circuit(r.controller).amps > 0
}

function call(r: Region): Region {
  const signal = assess(r.rig,r.site,r.minute,online(r))
  const {station, via, reason, down} = signal
  const last = {
    rig:r.rig, minute:r.minute, site:r.site, online:signal.online, support:supportLevel(r.guided,r.missed),
    reading:{station, via, reason, dbm:down.dbm, obstruction:down.obstruction},
  }
  const next = {...r, last}
  if (signal.station !== 'Riverbend' || !signal.active) return next
  if (signal.heard && !next.heardAt) next.heardAt = r.minute
  if (signal.reason === 'contact') {
    if (signal.via) return {...next, relay:r.relay ?? last}
    return {...next, direct:r.direct ?? last, trial:r.trial ?? last}
  }
  if (signal.via && last.online) return {...next, missed:true}
  if (r.rig.khz === signal.khz && !signal.via) return {...next, trial:r.trial ?? last}
  return next
}

function experiment(r: Region, choice: Prediction): Region {
  if (r.site !== 'Northlight' || r.rig.placement !== 'low' || r.prediction) return r
  const rig = {...r.rig, placement:'mast' as const}
  const before = assess(r.rig,r.site,r.minute,online(r))
  if (before.khz !== r.rig.khz || !before.active || before.via) return r
  const after = assess(rig,r.site,r.minute,online(r))
  return {...r, rig, prediction:{ choice, before:before.down.dbm, after:after.down.dbm }}
}

function equipment(r: Region, action: Equipment): Region {
  if (typeof action === 'object') {
    if ('tune' in action) return {...r, rig:{...r.rig,...action.tune}}
    if ('predict' in action) return experiment(r, action.predict)
    if ('lab' in action) return r.view === 'lab' ? {...r, lab:operate(r.lab, action.lab)} : r
  } else {
    if (action === 'guide' && r.view === 'radio') return r.relay ? r : {...r, guided:true}
    if (action === 'reset-lab') return r.view === 'lab' ? {...r,lab:startBench('Fuse')} : r
  }
  if (r.view !== 'repair' || r.site !== 'Ridge') return r
  return {...r,controller:repair(r.controller, action)}
}

// Larch is a walking trip. The rig stays at the Northlight radio site.
export function atDepot(r:Region) {
  return r.view === 'depot'
}

export function atStation(r:Region) {
  return r.site === 'Northlight' && !atDepot(r) && !town(r) && r.view!=='Quarry'
}

export function awayFromRig(r:Region,action:unknown) {
  if (r.view==='Quarry' || town(r)) return action !== 'manual'
  return atDepot(r) && action !== 'shack' && action !== 'manual'
}

export function advance(r: Region, action: Action): Region {
  if (awayFromRig(r,action)) return r
  if (isHomeAction(action)) return atHome(r,action)
  if (action === 'radio') return {...r,view:'radio'}
  if (action === 'workbench') return {...r,view:r.site === 'Ridge' ? 'repair' : 'lab'}
  // The manual covers both open circuits and repeater access, regardless of the current panel.
  if (action === 'manual') return {...r, guided:r.guided || !r.relay, controller:repair(r.controller,'guide')}
  if (action === 'wait') {
    const signal = assess(r.rig,r.site,r.minute,online(r))
    return {...r, minute:nextWatch(signal,r.minute)}
  }
  let next = r
  if (action === 'travel') {
    const home = r.site === 'Ridge'
    next = {...r, home:{...r.home,ridge:true}, minute:r.minute + ridgeMinutes, site:home ? 'Northlight' : 'Ridge', view:home ? 'radio' : 'repair'}
  } else if (action === 'call') next = call(r)
  else return equipment(r,action)
  if (next.relay && next.site === 'Northlight' && !next.completedAt) return {...next, completedAt:next.minute}
  return next
}

interface Observation {
  group: string
  note: string
  support?: Support
}
export function regionalPractice(r: Region): Observation[] {
  const log: Observation[] = []
  if (r.controller.diagnosed) log.push({
    group:'T7D', note:'Measured 12 V across the open return with no coil current.', support:supportLevel(r.controller.guided,r.controller.missed),
  })
  if (r.prediction) {
    const p = r.prediction
    log.push({group:'T9A', note:'Predicted a ' + p.choice + ' signal on the mast. Received power changed from '
      + p.before.toFixed(1) + ' to ' + p.after.toFixed(1) + ' dBm.'})
  }
  if (r.trial) {
    const {site,reading} = r.trial
    const measurements = ' Terrain loss was ' + reading.obstruction.toFixed(1)
      + ' dB. Estimated received power was ' + reading.dbm.toFixed(1) + ' dBm.'
    log.push({group:'T3C', note:'Tested the direct path from ' + site + '.' + measurements})
  }
  if (r.direct) log.push({group:'T2A', note:localTime(r.direct.minute) + '. Reached Riverbend on simplex from '
    + r.direct.site + ' with the ' + r.direct.rig.antenna + ' at ' + r.direct.rig.watts + ' W.'})
  if (r.relay) log.push({group:'T2B', support:r.relay.support, note:localTime(r.relay.minute)
    + '. Reached Riverbend through Alder from ' + r.relay.site + ' with '
    + r.relay.rig.offset + ' kHz transmit offset and a ' + r.relay.rig.tone + ' Hz tone.'})
  const copy = r.neighbors?.firstCopy
  if (copy) log.push({
    group:'T2C', support:copy.support,
    note:localTime(copy.minute)+' · '+copy.site+' · '+copy.khz+' kHz. Read back the count, loading point and time to Riverbend.',
  })
  return log
}
