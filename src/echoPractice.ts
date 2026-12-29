import { z } from 'zod'

export const tasks = {
  interference:{group:'T7B',title:'Isolate local noise',hint:'Measure with the converter running, then use the battery or move the pickup. Compare with the attenuator out.'},
  packet:{group:'T8D',title:'Recover the packet',hint:'Use the 1200 baud rate on the sleeve. Bypass the attenuator and reduce noise until the data checks agree.'},
  approach:{group:'T8B',title:'Copy the approaching beacon',hint:'Try minute 1 with the receiver 10 kHz above the nominal channel.'},
  depart:{group:'T8B',title:'Copy the receding beacon',hint:'Try minute 7 with the receiver 10 kHz below the nominal channel.'},
}
export type Task = keyof typeof tasks
export const activity = z.strictObject({
  guided:z.boolean(),missed:z.boolean(),
  observation:z.string().max(240).optional(),
  success:z.strictObject({
    minute:z.int().nonnegative(),support:z.enum(['independent','feedback','guided']),note:z.string().max(240),
  }).optional(),
}).refine(a => !a.success || a.success.support === level(a))
export const skills = z.strictObject({interference:activity,packet:activity,approach:activity,depart:activity})
type Activity = z.infer<typeof activity>

function level(a:{guided:boolean,missed:boolean}) {
  return a.guided ? 'guided' : a.missed ? 'feedback' : 'independent'
}

export function observe(a:Activity,note:string,missed=false) {
  a.observation = note
  if (!a.success && missed) a.missed = true
}

export function demonstrate(a:Activity,note:string,minute:number) {
  a.success ??= {minute,note,support:level(a)}
}
