import { jobs as serviceJobs, titles, note } from '../service.ts'
import { guideJob, jobs, type Toolkit } from '../toolkit/book.ts'
import type { Game } from '../game.ts'
import { practice, type Support } from '../learning.ts'
import { regionalPractice, type Region } from '../region.ts'
import { demonstrations } from '../trafficPractice.ts'
import { requestIds } from '../trafficContent.ts'
import { tasks, type Task } from '../echoPractice.ts'
import { day, nextDuty, type Entry, type Watch } from '../watchRecord.ts'
import { guidePlans, planResult, type Planning } from './privileges.ts'
import { localTime } from '../schedule.ts'
import type { Group } from './references.ts'

export function consultReference(game:Game,group:Group,at:number) {
  let next = game
  if (['T1B','T1E','T1F'].includes(group)) next = {...game,plans:guidePlans(game.plans ?? {},at)}
  if (!game.region) return next
  const region = guideWatch(guideJob(game.region,group,at))
  return region===game.region ? next : {...next,region}
}

export function guideWatch(r:Region):Region {
  const w = r.watch
  if (!w || !nextDuty(w.current)) return r
  return {...r,watch:{...w,current:{...w.current,guided:true}}}
}

export interface Observation {
  group:string
  note:string
  support?:Support
  transfer?:boolean
  delayed?:boolean
}

const duties:Record<Entry['duty'],Group[]> = {
  power:['T0A','T0B','T0C','T5C'],match:['T7C','T9B'],check:['T2A'],copy:['T2C'],
  receipt:['T2C'],open:['T2C'],hold:['T2C'],relay:['T2C'],ack:['T2C'],
  release:['T2C'],routine:['T2C'],close:['T2C'],file:['T2C'],
}

export function watchPractice(w:Watch) {
  const s = w.current
  const spaced = s.previousAt !== undefined && s.beganAt >= s.previousAt + day
  const corrected = s.events.some(e => e.readback)
  function report(entries:Entry[],drill:boolean) {
    return entries.flatMap(e => duties[e.duty].map(group => {
      const independent = e.support === 'independent'
      return {
        group,support:e.support,
        note:(drill ? 'Drill' : 'Standing Watch')+' · '+localTime(e.minute)+' · '+e.note,
        transfer:independent && (drill ? !s.repeated && (e.duty === 'match' || (corrected && e.duty==='ack')) : e.duty === 'copy'),
        delayed:independent && drill && spaced,
      }
    }))
  }
  return [...report(w.first ?? [],false),...report(s.events,s.scenario === 'drill')]
}

function archive(r:Region):Observation[] {
  const echo = r.echo
  if (!echo) return []
  const result:Observation[] = []
  for (const id of Object.keys(tasks) as Task[]) {
    const {success,observation} = echo.skills[id]
    const note = success?.note ?? observation
    if (note) result.push({group:tasks[id].group,note,support:success?.support})
  }
  const dock = echo.home?.record.success
  if (dock) result.push({group:'T7B',note:dock.note,support:dock.support,transfer:dock.support === 'independent'})
  return result
}

function operatingPlans(plans:Planning):Observation[] {
  const rows:Observation[] = []
  for (const id of ['phone','morse'] as const) {
    const p = plans[id]?.attempt
    if (!p) continue
    const support = planResult(plans,id)
    const note = 'US plan · '+p.mode+' · '+p.khz+' kHz · '+p.watts+' W PEP'+(support ? ' · designated operator and timed ID' : ' · needs revision')
    const transfer = id === 'morse' && support === 'independent' && !!planResult(plans,'phone')
      && plans.morse!.at > plans.phone!.at
    for (const group of ['T1B','T1E','T1F']) rows.push({group,note,support,transfer:group === 'T1B' && transfer})
  }
  return rows
}

function shopPractice(book:Toolkit):Observation[] {
  const rows:Observation[] = []
  for (const [id,t] of Object.entries(book.log)) {
    const {group,title} = jobs[id]
    if (t.started!==undefined) rows.push({group,note:title+' · in progress'})
    for (const variant of ['field','teach'] as const) {
      const s = t[variant]
      if (!s) continue
      const role = variant==='field' ? 'Field work' : 'Teaching'
      const first = s.firstIndependent
      if (first) rows.push({group,note:role+' · '+title+' · first independent attempt · '+localTime(first.minute),
        support:'independent',transfer:first.transfer,delayed:first.delayed})
      rows.push({group,note:role+' · '+title+' · '+localTime(s.minute),
        support:s.support,transfer:s.transfer,delayed:s.delayed})
    }
  }
  return rows
}

export function observations(g:Game):Observation[] {
  const log:Observation[] = practice(g).map(o => ({group:o.group,note:o.note,support:o.success?.support}))
  if (g.plans) log.push(...operatingPlans(g.plans))
  const r = g.region
  if (!r) return log
  log.push(...regionalPractice(r),...archive(r))
  for (const id of requestIds) {
    const t = r.traffic?.[id]
    if (!t) continue
    for (const m of [...t.first ?? [],...t.messages]) log.push(...demonstrations(id,m))
  }
  if (r.watch) log.push(...watchPractice(r.watch))
  for (const id of serviceJobs) {
    const order = r.quarry?.[id]
    if (!order) continue
    const support = order.filed ? order.help ?? 'independent' : undefined
    log.push({group:'T7D',note:'Quarry service · '+titles[id]+' · '+localTime(order.filed ?? order.accepted)+' · '+note(id,order),
      support,transfer:id==='ben' && support==='independent'})
  }
  if (r.toolkit) log.push(...shopPractice(r.toolkit))
  return log
}
