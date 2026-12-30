import { z } from 'zod'
import { supportLevel } from '../learning.ts'

// Two planning cases for a US land station. Nothing here tunes the story radio.
export const plans = {
  phone:{task:'Arrange a twelve-minute voice contact on 10 metres.',mode:'USB',low:28300,high:28500},
  morse:{task:'Arrange a twelve-minute Morse contact on 40 metres.',mode:'CW',low:7025,high:7125},
} as const
export type Case = keyof typeof plans

const settings = z.strictObject({
  operator:z.boolean(),khz:z.literal([7100,7125,28200,28400,28499]),mode:z.enum(['USB','CW']),
  watts:z.literal([10,250]),id:z.enum(['name','end','both']),
})
export type Settings = z.infer<typeof settings>
export const defaults:Settings = {operator:false,khz:28200,mode:'USB',watts:250,id:'name'}

export function occupied(p:Settings) {
  return p.mode === 'USB' ? [p.khz+0.3,p.khz+3] : [p.khz-0.25,p.khz+0.25]
}
export function reason(id:Case,p:Settings) {
  const job = plans[id]
  if (!p.operator) return 'A passing score alone grants no privileges. Designate the licensed control operator.'
  if (p.mode !== job.mode) return 'Select a mode that carries the requested traffic.'
  const [low,high] = occupied(p)
  if (low < job.low || high > job.high) return 'Keep the whole signal within '+job.low+' to '+job.high+' kHz for this task.'
  if (p.watts > 200) return 'Technician HF is limited to 200 W PEP. Use the least power needed.'
  if (p.id !== 'both') return 'Send the assigned station call at least every ten minutes during the contact and at the end.'
}

const caseRecord = z.strictObject({
  guided:z.boolean(),missed:z.boolean(),attempt:settings.optional(),at:z.int().nonnegative(),
})
export const planning = z.strictObject({phone:caseRecord.optional(),morse:caseRecord.optional()})
export type Planning = z.infer<typeof planning>

export function planResult(record:Planning,id:Case) {
  const entry = record[id]
  if (!entry?.attempt || reason(id,entry.attempt)) return
  return supportLevel(entry.guided,entry.missed)
}

// Both cases use the same privilege and identification references.
export function guidePlans(record:Planning,at:number):Planning {
  const next = {...record}
  for (const id of ['phone','morse'] as const) {
    if (planResult(record,id) || record[id]?.guided) continue
    next[id] = {missed:false,...record[id],at,guided:true}
  }
  return next
}

export function tryPlan(record:Planning,id:Case,action:Settings|'hint',at:number):Planning {
  if (planResult(record,id)) return record
  if (action === 'hint') return guidePlans(record,at)
  const entry = record[id] ?? {guided:false,missed:false}
  return {...record,[id]:{...entry,at,attempt:action,missed:entry.missed || !!reason(id,action)}}
}
