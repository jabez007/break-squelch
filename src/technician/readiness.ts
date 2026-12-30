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
  const r = game.region
  const w = r?.watch
  if (r && w && nextDuty(w.current)) {
    const watch = {...w,current:{...w.current,guided:true}}
    return {...next,region:{...r,watch}}
  }
  return next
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
  function report(entries:Entry[],drill:boolean) {
    return entries.flatMap(e => duties[e.duty].map(group => {
      const independent = e.support === 'independent'
      return {
        group,support:e.support,
        note:(drill ? 'Drill' : 'Standing Watch')+' · '+localTime(e.minute)+' · '+e.note,
        transfer:independent && (drill ? !s.repeated && e.duty === 'match' : e.duty === 'copy'),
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
  return log
}
