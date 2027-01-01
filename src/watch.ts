import { assess, type Assessment, type Rig } from './network.ts'
import { scheduled, nextWindow, localTime } from './schedule.ts'
import { atStation, online, type Region } from './region.ts'
import { refreshStation } from './traffic.ts'
import { capture, clarify, missing, readbackMatches, transcript } from './reception.ts'
import { supportLevel } from './learning.ts'
import { explain } from './radioReport.ts'
import { bridge, diagnose, inspect, type Fault, type Plan, type Port } from './watchBench.ts'
import { nextDuty, type Shift } from './watchRecord.ts'
import { assignments, drillReadback, netInvitation, destination, hints, isCall, roster, type Call, type Scenario } from './watchContent.ts'

export type WatchAction = 'start'|'leave'|'drill'|'hint'|'listen'|'yield'|'checkPower'|'copy'|'correct'|'clarify'|'reveal'
  | {plan:Partial<Plan>} | {predict:'lower'|'same'} | {measure:Port} | {repair:Fault}
  | {tune:Partial<Rig>} | {book:'Millcross'|'Riverbend'} | {identify:boolean}
  | {call:Call} | {draft:string} | {file:number}

function begin(r:Region,scenario:Scenario,now:number):Shift {
  return {
    started:r.minute,beganAt:now,scenario,events:[],notice:'',draft:'',
    guided:false,missed:false,identified:false,
    plan:{isolated:null,fuse:null,clear:null,access:null,amps:0,minutes:5},
    line:{installed:false,near:false,far:false,repaired:false},
  }
}

function reject(s:Shift,note:string) {
  s.notice = note
  s.missed = true
}

function log(s:Shift,r:Region,now:number,note:string) {
  const duty = nextDuty(s)!
  const support = supportLevel(s.guided,s.missed)
  s.events.push({duty,minute:r.minute,at:now,note,support,...(isCall(duty) ? {khz:r.rig.khz} : {})})
  s.notice = note
  s.guided = s.missed = false
}

function power(s:Shift,a:WatchAction,r:Region,now:number) {
  if (typeof a === 'object' && 'plan' in a) Object.assign(s.plan,a.plan)
  if (a !== 'checkPower') return
  const problem = inspect(s.plan,s.scenario)
  if (problem) return reject(s,problem)
  log(s,r,now,'Pack isolated. Fused 12 V supply · '+s.plan.amps+' A. Clear site, access restricted · '+s.plan.minutes*10+'% duty.')
}

function measure(s:Shift,port:Port,r:Region,now:number) {
  const t = s.line
  if (port === 'far' && !t.prediction) {
    s.notice = 'Predict the far load reading relative to the installed system first.'
    return
  }
  const {swr,reflected} = bridge(s.scenario,port,t.repaired)
  if (t.repaired && port === 'installed') {
    const before = bridge(s.scenario,'installed')
    log(s,r,now,'Replaced '+assignments[s.scenario].fault+'. Predicted '+t.prediction+' at far load. Installed SWR '+before.swr+':1 → '+swr+':1.')
    return
  }
  t[port] = true
  s.notice = 'SWR '+swr+':1 · '+reflected+' mW reflected.'
  if (port === 'far') s.notice += ' Compare your prediction with the section you bypassed.'
}

function match(s:Shift,a:WatchAction,r:Region,now:number) {
  if (typeof a !== 'object') return
  if ('predict' in a && !s.line.far) s.line.prediction = a.predict
  if ('measure' in a) measure(s,a.measure,r,now)
  if ('repair' in a && !s.line.repaired) {
    const problem = diagnose(s.line,s.scenario,a.repair)
    if (problem) return reject(s,problem)
    s.notice = 'Power isolated for replacement. Reconnect and test the installed system.'
  }
}

// Riverbend shares its first minute with a scheduled local report.
export function landingReport(minute:number,signal:Assessment) {
  return signal.station === 'Riverbend' && signal.active && !scheduled(signal.station,minute-1)
}

export function busy(r:Region) {
  return landingReport(r.minute,assess(r.rig,r.site,r.minute,online(r)))
}

function listen(s:Shift,r:Region) {
  const signal = assess(r.rig,r.site,r.minute,online(r))
  delete s.listened
  if (!signal.heard) {
    s.notice = explain(signal)
    return
  }
  if (landingReport(r.minute,signal)) {
    s.notice = 'Busy · a landing report is in progress. Leave the frequency clear.'
    return
  }
  s.listened = r.rig.khz
  s.notice = nextDuty(s)==='check' && signal.station==='Riverbend'
    ? 'Riverbend · “'+netInvitation+'”'
    : signal.station+' listening. Channel clear.'
}

function netPath(s:Shift,r:Region,action:Call) {
  const signal = assess(r.rig,r.site,r.minute,online(r))
  if (signal.station !== destination(action)) return 'Wrong destination. Check the operator and frequency.'
  if (signal.reason !== 'contact') return explain(signal)
  if (landingReport(r.minute,signal)) return 'Frequency in use. Yield to the transmission, then listen again.'
  if (s.listened !== r.rig.khz) return 'Listen on this channel before calling.'
  if (!s.identified) return 'Include the Northlight station ID.'
  return signal
}

function call(s:Shift,r:Region,action:Call,now:number,correct=false) {
  if (action !== nextDuty(s)) return reject(s,'Check net control and the traffic order. Clear priority traffic before releasing routine traffic.')
  const signal = netPath(s,r,action)
  if (typeof signal === 'string') return reject(s,signal)
  const job = assignments[s.scenario]
  if (action==='ack' && !!s.events.at(-1)?.readback !== correct)
    return reject(s,'Compare the ramp in the readback with your relay. Correct a discrepancy before releasing traffic.')
  if (action === 'check') s.rx = capture(signal)
  const text = {check:transcript(s.scenario,s.rx),receipt:s.draft,open:'',hold:'',relay:s.draft,ack:s.draft,
    release:job.routine,routine:job.routine,close:''}[action]
  const reply = correct ? 'Corrected the ramp. Rowan reads back' : roster[action].reply
  log(s,r,now,'Northlight · '+reply+(text ? ' '+text : ''))
  if (action==='relay' && s.scenario==='drill') s.events.at(-1)!.readback = drillReadback
  if (action === 'receipt' || action === 'routine') s.identified = false
  r.minute++
}

function channel(s:Shift,a:WatchAction,r:Region,now:number) {
  if (a === 'correct') return call(s,r,'ack',now,true)
  if (a === 'listen') return listen(s,r)
  if (a === 'yield') {
    r.minute++
    s.notice = 'Held the channel clear for one minute. Listen again.'
    delete s.listened
  }
  if (typeof a !== 'object') return
  if ('identify' in a) s.identified = a.identify
  if ('tune' in a || 'book' in a) {
    delete s.listened
    if ('tune' in a) r.rig = {...r.rig,...a.tune}
    else r.minute = nextWindow(a.book,r.minute)
    s.notice = ''
  }
  if ('call' in a) call(s,r,a.call,now)
}

function record(s:Shift,a:WatchAction,r:Region,now:number) {
  if (typeof a === 'object' && 'draft' in a) s.draft = a.draft.slice(0,80)
  if (a === 'clarify' || a === 'reveal') {
    if (!s.rx || s.rx.recovery) return
    if (a === 'reveal') {
      s.guided = true
      s.rx = clarify(s.rx,r.minute)
      s.notice = 'Guided reveal. Check your priority copy.'
      return
    }
    const signal = netPath(s,r,'check')
    if (typeof signal === 'string') {
      s.notice = signal
      return
    }
    s.rx = clarify(s.rx,r.minute,signal)
    s.notice = 'Nia repeats the priority message slowly. Check your copy.'
    r.minute++
    return
  }
  if (a !== 'copy') return channel(s,a,r,now)
  if (missing(s.scenario,s.rx)) return reject(s,'Incomplete reception. Ask Nia to repeat the missing detail.')
  if (!readbackMatches(assignments[s.scenario].priority,s.draft)) return reject(s,'Copy differs. Check the action and location.')
  s.draft = assignments[s.scenario].priority
  log(s,r,now,'Checked copy for Millcross · '+s.draft)
}

function perform(s:Shift,a:WatchAction,r:Region,now:number) {
  const duty = nextDuty(s)
  if (!duty) return
  if (a === 'hint') {
    s.guided = true
    s.notice = s.events.at(-1)?.readback ? 'Rowan copied the wrong ramp. Correct the location and ask for a fresh readback.' : hints[duty]
  } else if (duty === 'power') power(s,a,r,now)
  else if (duty === 'match') match(s,a,r,now)
  else if (duty === 'copy') record(s,a,r,now)
  else if (isCall(duty)) channel(s,a,r,now)
  else if (typeof a === 'object' && 'file' in a) {
    const ack = s.events.find(e => e.duty === 'ack')!
    if (ack.minute !== a.file) return reject(s,'Check the priority acknowledgment time. A send alone does not prove delivery.')
    log(s,r,now,'Signed at Northlight · priority acknowledged '+localTime(a.file)+'. Both messages confirmed.')
  }
}

export function standWatch(r:Region,a:WatchAction,now:number):Region {
  if (!atStation(r) || !r.echo?.completedAt || r.echo.view !== 'closed') return r
  if (a === 'start') {
    const current = r.watch?.current ?? begin(r,'watch',now)
    return {...r,watch:{...r.watch,open:true,current}}
  }
  if (!r.watch?.open) return r
  const watch = structuredClone(r.watch)
  const s = watch.current
  const next = {...r,watch}
  if (a === 'leave') {
    watch.open = false
    delete s.listened
  } else if (a === 'drill' && !nextDuty(s)) {
    watch.first ??= s.events
    watch.current = {...begin(r,'drill',now),previousAt:s.events.at(-1)!.at,repeated:s.scenario === 'drill'}
  } else perform(s,a,next,now)
  return refreshStation(r,next)
}
