// Fictional shielded training bench. The coupler supplies the wanted signal.
// Moving the pickup away from the converter reduces locally coupled interference.
export interface Receiver {
  baud:number
  battery:boolean
  remote:boolean
  attenuator:boolean
}

export function meter(rig:Receiver,interfering = !rig.battery) {
  const signal = -95 - (rig.attenuator ? 20 : 0)
  const interference = -101 - (rig.remote ? 15 : 0) - (rig.attenuator ? 20 : 0)
  const noise = !interfering ? -120 : 10 * Math.log10(10 ** (interference / 10) + 10 ** -12)
  return {signal,noise:Math.round(noise),snr:Math.round(signal - noise)}
}

function sum(bytes:Uint8Array) {
  return bytes.reduce((total,value) => (total + value) % 256,0)
}

// One repeatable bit error in a marginal frame. The teaching checksum detects it,
// but does not reconstruct missing words or implement AX.25 framing.
export function packet(rig:Receiver,text:string,interfering = !rig.battery) {
  const reading = meter(rig,interfering)
  const bytes = new TextEncoder().encode(text)
  const expected = sum(bytes)
  if (reading.snr < 6) return {...reading,expected,result:'weak',check:null} as const
  if (rig.baud !== 1200) return {...reading,expected,result:'rate',check:null} as const
  if (reading.snr < 12) bytes[0] ^= 1
  const check = sum(bytes)
  return {...reading,expected,check,result:check === expected ? 'verified' : 'corrupt'} as const
}

export const center = 436500
// Recorded samples at one-minute intervals. Positive range rate means receding.
const elevations = [-4,7,19,37,58,37,19,7,-4]
const rates = [-7,-6.8,-6,-3.5,0,3.5,6,6.8,7]
export const endOfPass = rates.length - 1
export function pass(index:number) {
  const speed = rates[index]
  const shift = Math.round(-center * speed / 299792.458) || 0
  return {speed,shift,elevation:elevations[index],khz:center + shift}
}

export function beacon(index:number,khz:number) {
  const sample = pass(index)
  if (sample.elevation <= 0) return 'hidden'
  return Math.abs(sample.khz - khz) <= 2 ? 'received' : 'detuned'
}
