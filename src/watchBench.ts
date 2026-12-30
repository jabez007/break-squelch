import { z } from 'zod'
import { assignments, type Scenario } from './watchContent.ts'

const decision = z.boolean().nullable()
export const planRecord = z.strictObject({
  isolated:decision, fuse:decision, clear:decision, access:decision,
  amps:z.literal([0,1,2,3]), minutes:z.literal([1,2,5]),
})
export type Plan = z.infer<typeof planRecord>
export function inspect(plan:Plan,scenario:Scenario) {
  const {load,limit} = assignments[scenario]
  if (!plan.isolated) return 'The spare pack is swollen. Keep it disconnected and out of service.'
  if (!plan.fuse) return 'A bypass leaves wiring unprotected. Check the fuse label.'
  if (plan.amps * 12 !== load) return 'Check the load current at 12 V. DC power equals voltage times current.'
  if (!plan.clear) return 'The proposed mast could fall across a power line. Reject that location.'
  if (!plan.access) return 'People can reach the antenna. Secure the exclusion area before transmitting.'
  if (plan.minutes * 10 > limit) return 'Transmit time exceeds the site card. Reduce the duty cycle.'
}

export const ports = ['installed','near','far'] as const
export type Port = typeof ports[number]
export type Fault = 'feeder'|'antenna'

// A 1 W bridge sees a purely resistive equivalent at one frequency. No line loss or reactance.
export function bridge(scenario:Scenario,port:Port,repaired=false) {
  const badLine = assignments[scenario].fault === 'feeder'
  const mismatch = !repaired && (port === 'installed' || (port === 'far' && badLine))
  const load = mismatch ? (badLine ? 200 : 150) : 50
  const reflection = (load-50)/(load+50)
  const swr = (1+reflection)/(1-reflection)
  return {swr:Math.round(swr),reflected:Math.round(1000*reflection**2)}
}

export const testRecord = z.strictObject({
  prediction:z.enum(['same','lower']).optional(),
  installed:z.boolean(),near:z.boolean(),far:z.boolean(),repaired:z.boolean(),
}).refine(t => (!t.far || t.prediction) && (!t.repaired || (t.installed && t.near && t.far)))
export type LineTest = z.infer<typeof testRecord>

export function diagnose(t:LineTest,scenario:Scenario,fault:Fault) {
  if (!t.installed || !t.near || !t.far) return 'Compare all three readings before replacing equipment.'
  if (fault !== assignments[scenario].fault) return 'Recheck the far load. Which part is still in circuit for that test?'
  t.repaired = true
}
