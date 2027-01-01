import { inquire, type Inquiry } from './remember.ts'
import { checkAtHome, newCheck, type HomeAction } from './homeCheck.ts'
import { exchangeTime, readyToReturn, type Echo } from './echoRecord.ts'
import { collect, compare, claims, type Claim, type RecordId } from './investigation.ts'
import { beacon, center, endOfPass, meter, packet, pass } from './echoRadio.ts'
import { demonstrate, observe, tasks, type Task } from './echoPractice.ts'
import { atStation, type Region } from './region.ts'
import { refreshStation } from './traffic.ts'

type Bench = 'measure'|'battery'|'remote'|'attenuator'|'decode'|'listen'|'next'|'reset'
  | {baud:300|1200} | {khz:number} | {help:Task}
export type Step = 'open'|'close'|'visit'|'return'|'log'|'ledger'|'kit'|'file'|'live'|'copy'
  | Inquiry | Bench | {home:HomeAction} | {claim:Claim,links:[RecordId,RecordId]}

function start(started:number):Echo {
  const task = () => ({guided:false,missed:false})
  return {
    view:'shack',book:{},started,kit:false,receiver:{baud:300,battery:false,remote:false,attenuator:false},
    index:0,khz:center,notice:'',records:[],conclusions:[],
    skills:{interference:task(),packet:task(),approach:task(),depart:task()},
  }
}

function recover(e:Echo,id:RecordId,minute:number) {
  const existing = e.records.find(item => item.id === id)
  const item = existing ?? collect(id,minute)
  if (!existing) e.records.push(item)
  e.notice = (existing ? 'On file · ' : 'Filed · ') + item.source + '. ' + item.text
}

function link(e:Echo,step:Extract<Step,{claim:Claim}>,minute:number) {
  const {claim,links} = step
  const [a,b] = links.map(id => e.records.find(item => item.id === id))
  if (!a || !b) return 'Recover both records first.'
  const problem = compare(claim,a,b)
  if (problem) return problem
  if (claim !== 'storm' && claim !== 'recovery') return 'The records do not establish that claim.'
  if (e.conclusions.some(c => c.claim === claim)) return 'Already in the chronology.'
  e.conclusions.push({claim,links:[...links],text:claims[claim],minute})
  return 'Supported by two independent sources. Added to the chronology.'
}

function measure(e:Echo,minute:number) {
  const {signal,noise,snr} = meter(e.receiver)
  const task = e.skills.interference
  const note = 'Signal ' + signal + ' dBm · Noise ' + noise + ' dBm · S/N ' + snr + ' dB.'
  observe(task,note)
  if (e.receiver.attenuator) return note + ' Input attenuated. Keep both measurements at the same input gain.'
  if (!e.receiver.battery && !e.receiver.remote) {
    e.baseline ??= noise
    return note + ' Baseline recorded at the bench.'
  }
  if (e.baseline === undefined) {
    observe(task,note,true)
    return note + ' Compare with the converter running and pickup nearby.'
  }
  const change = e.baseline - noise
  if (change <= 0) return note
  if (e.receiver.battery && e.receiver.remote) {
    observe(task,note,true)
    return note + ' Two settings changed. Isolate one change to identify its effect.'
  }
  const method = e.receiver.battery ? 'battery power' : 'pickup separation'
  const result = 'Noise fell ' + change + ' dB with ' + method + '. ' + note
  demonstrate(task,result,minute)
  return result
}

function decodePacket(e:Echo,minute:number) {
  const task = e.skills.packet
  const reading = packet(e.receiver,collect('clue.e07',minute).text)
  const {snr,result,check,expected} = reading
  const note = 'S/N ' + snr + ' dB. '
  const report = {
    weak:'No sync. The signal is buried in noise.',
    rate:'Timing mismatch. Check the data rate on the sleeve.',
    corrupt:'Frame rejected. Check ' + check + ' differs from ' + expected + '. Reduce interference and retry.',
    verified:'1200 baud. Frame verified. Both checks read ' + check + '.',
  }[result]
  observe(task,note + report,result !== 'verified')
  if (result === 'verified') {
    demonstrate(task,note + report,minute)
    recover(e,'clue.e07',minute)
  }
  return note + report
}

function listen(e:Echo,minute:number) {
  const sample = pass(e.index)
  const result = beacon(e.index,e.khz)
  if (result === 'hidden') return 'Below the horizon. Advance the recording or restart the pass.'
  const note = 'Minute ' + e.index + ' · ' + e.khz + ' kHz · Elevation ' + sample.elevation + '°. '
  if (sample.speed === 0) return note + (result === 'received' ? 'Beacon copied at closest approach.' : 'No lock at closest approach.')
  const task = sample.speed < 0 ? e.skills.approach : e.skills.depart
  if (result === 'detuned') {
    const miss = note + 'No lock. Signal is ' + (e.khz < sample.khz ? 'higher.' : 'lower.')
    observe(task,miss,true)
    return miss
  }
  const message = note + 'Copied “TRAINING 6 · BUS 12 V”. Shift ' + sample.shift + ' kHz.'
  demonstrate(task,message,minute)
  return message
}

function bench(e:Echo,step:Bench,minute:number) {
  if (typeof step === 'object') {
    if ('help' in step) {
      const task = e.skills[step.help]
      if (!task.success) task.guided = true
      return tasks[step.help].hint
    }
    if ('baud' in step) e.receiver.baud = step.baud
    if ('khz' in step && Math.abs(step.khz-center) <= 10 && step.khz % 5 === 0) e.khz = step.khz
    return ''
  }
  switch (step) {
    case 'measure': return measure(e,minute)
    case 'decode': return decodePacket(e,minute)
    case 'listen': return listen(e,minute)
    case 'next': e.index = Math.min(endOfPass,e.index + 1); return ''
    case 'reset': e.index = 0; return 'Training pass rewound. Earlier observations kept.'
    default: e.receiver[step] = !e.receiver[step]; return ''
  }
}

function archive(e:Echo,step:'kit'|'ledger'|'file'|'live'|'copy',minute:number) {
  if (e.view !== 'archive') return
  if (step === 'kit') {
    e.kit = true
    e.notice = 'Recovered a portable receiver, packet decoder and satellite trainer.'
  } else if (step === 'ledger') recover(e,'clue.e06',minute)
  else if (e.skills.packet.success) {
    if (step === 'live') e.notice = 'The sleeve holds an incomplete record. There is no present-day contact or restoration report.'
    else recover(e,step === 'file' ? 'clue.e08' : 'copy.e07',minute)
  }
}

function travel(e:Echo,minute:number) {
  if (e.view === 'shack') {
    e.visited ??= minute
    e.view = 'archive'
    e.notice = ''
  } else {
    e.view = 'closed'
    if (readyToReturn(e)) e.completedAt ??= minute
  }
}

function work(e:Echo,step:Exclude<Step,Inquiry|'open'|'close'|'visit'|'return'>,minute:number) {
  if (typeof step === 'object' && 'home' in step) {
    if (e.completedAt && e.view === 'shack') e.notice = checkAtHome(e.home ??= newCheck(),step.home,minute)
    return
  }
  if (typeof step === 'object' && 'claim' in step) {
    e.notice = link(e,step,minute)
    return
  }
  switch (step) {
    case 'log': if (e.view === 'shack') recover(e,'clue.e09',minute); break
    case 'kit': case 'ledger': case 'live': case 'copy': case 'file':
      archive(e,step,minute)
      break
    default: if (e.kit) e.notice = bench(e,step,minute)
  }
}

export function journey(r:Region,step:Step):Region {
  if (!atStation(r) || r.watch?.open || !exchangeTime(r)) return r
  if (!r.echo || r.echo.view === 'closed') {
    if (step !== 'open') return r
    const echo = r.echo ? {...r.echo,view:'shack' as const,notice:''} : start(r.minute)
    return {...r,echo}
  }
  const echo = structuredClone(r.echo)
  let minute = r.minute
  switch (step) {
    case 'open': return r
    case 'close':
      if (echo.view !== 'shack') return r
      echo.view = 'closed'
      if (readyToReturn(echo)) echo.completedAt ??= minute
      break
    case 'visit': case 'return':
      if ((step === 'visit') !== (echo.view === 'shack')) return r
      minute += 45
      travel(echo,minute)
      break
    default:
      if (typeof step==='object' && ('lead' in step || 'question' in step || 'note' in step)) {
        echo.notice = ''
        inquire(echo,r,step)
      } else work(echo,step,minute)
  }
  return refreshStation(r,{...r,minute,echo})
}
