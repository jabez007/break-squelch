import { z } from 'zod'
import { meter, packet } from './echoRadio.ts'
import { activity, demonstrate, observe } from './echoPractice.ts'

export const homeCheck = z.strictObject({
  lamp:z.boolean(),remote:z.boolean(),battery:z.boolean(),
  baseline:z.number().optional(),reading:z.number().optional(),record:activity,
})
type Check = z.infer<typeof homeCheck>
export type HomeAction = 'lamp'|'remote'|'battery'|'measure'|'decode'

export function newCheck():Check {
  return {lamp:true,remote:false,battery:false,record:{guided:false,missed:false}}
}

// The dock has a quiet supply. The work light runs on a separate circuit.
export function checkAtHome(c:Check,action:HomeAction,minute:number) {
  const rig = {...c,baud:1200,attenuator:false}
  if (action === 'measure') {
    const {noise,snr} = meter(rig,c.lamp)
    c.reading = noise
    if (c.lamp && !c.remote) c.baseline ??= noise
    const note = 'Noise ' + noise + ' dBm · S/N ' + snr + ' dB.'
    observe(c.record,note)
    return note
  }
  if (action !== 'decode') {
    c[action] = !c[action]
    delete c.reading
    if (action === 'battery' && !c.record.success) delete c.baseline
    return ''
  }
  const text = 'NORTHLIGHT TEST · CLOCK OK'
  const reading = packet(rig,text,c.lamp)
  if (reading.result !== 'verified') {
    const note = 'Frame rejected at ' + reading.snr + ' dB. Check nearby sources of interference.'
    observe(c.record,note,true)
    return note
  }
  if (c.baseline === undefined || c.reading === undefined || c.reading >= c.baseline) {
    const note = 'Frame verified. Measure with the light on and the pickup at the bench. Then change one setting and measure again.'
    observe(c.record,note,true)
    return note
  }
  if (!c.lamp && c.remote) {
    const note = 'Frame verified. Two settings changed. Restore one setting and measure again to isolate the cause.'
    observe(c.record,note,true)
    return note
  }
  const method = c.lamp ? 'pickup moved' : 'work light off'
  const note = 'Northlight · ' + method + '. Noise fell ' + (c.baseline-c.reading) + ' dB. ' + text
  demonstrate(c.record,note,minute)
  return note
}
