import { packet } from '../echoRadio.ts'

export type Element = 'R1'|'R2'
export type Layout = 'series'|'parallel'
export type Mode = 'Ω'|'V'|'mA'
export type Socket = Element|'link'

export function bankCase(teach:boolean) {
  return {voltage:6,second:200,layout:teach ? 'parallel' : 'series',fault:teach ? 'R1' : 'R2'} as const
}

// Isolated 100 Ω + interchangeable resistor. One open at most.
export function loadBank(v:number,second:number,layout:Layout,open?:Element) {
  const r1 = open === 'R1' ? Infinity : 100
  const r2 = open === 'R2' ? Infinity : second
  const series = layout === 'series'
  const amps = series ? v/(r1+r2) : v/r1+v/r2
  const drop = (r:number) => series && Number.isFinite(r) ? amps*r : v
  const ma = amps*1000
  return {ma,mw:v*ma,volts:[drop(r1),drop(r2)],ohms:[r1,r2]}
}

export function meterInterlock(on:boolean,mode:Mode,socket:Socket) {
  if (mode==='mA' && socket!=='link') return 'Interlock · an ammeter across a load can short the supply.'
  if (mode==='Ω' && on && socket!=='link') return 'Isolate the supply before measuring resistance.'
}

export function probe(bank:ReturnType<typeof loadBank>,on:boolean,mode:Mode,socket:Socket) {
  const blocked = meterInterlock(on,mode,socket)
  if (blocked) return blocked
  if (mode === 'mA') {
    return (on ? bank.ma : 0).toFixed(2)+' mA'
  }
  if (socket === 'link') return 'Use the two test points across a part.'
  const i = socket === 'R1' ? 0 : 1
  if (mode === 'V') return (on ? bank.volts[i] : 0).toFixed(2)+' V'
  return Number.isFinite(bank.ohms[i]) ? bank.ohms[i]+' Ω' : 'OL · open'
}

// Ideal 6 V step from zero. Report capacitor volts or coil milliamps.
export function transient(part:'capacitor'|'coil',ohms:number,ms:number) {
  const cap = part === 'capacitor'
  const tau = cap ? ohms*100e-6 : 0.1/ohms
  const limit = cap ? 6 : 6000/ohms
  return Number((limit*(1-Math.exp(-ms/1000/tau))).toFixed(2))
}

// Protected 4 V trainer. Approximate the LED drop as 2 V and the NPN gain as 100.
export function indicator(forward:boolean,baseMA:number,ohms:number) {
  return forward ? Math.min(100*baseMA,2000/ohms) : 0
}

export type Aerial = 'whip'|'dipole'
const ratio = (magnitude:number) => (1+magnitude)/(1-magnitude)

// Illustrative series RLC equivalent near resonance, 1 W incident at the bridge.
// Matched line loss applies twice to the reflected power.
export function sweep(aerial:Aerial,cm:number,loss:number,crossed:boolean) {
  const resonance = (aerial === 'whip' ? 7500 : 15000)/cm
  const r = aerial === 'whip' ? 50 : 73
  return Array.from({length:9},(_,i) => {
    const mhz = 138+i*2
    const x = r*10*(mhz/resonance-resonance/mhz)
    const reflectedFraction = ((r-50)**2+x*x)/((r+50)**2+x*x)
    const transmission = 10**(-loss*Math.sqrt(mhz/150)/10)
    const reflected = reflectedFraction*transmission**2
    const delivered = transmission*(1-reflectedFraction)
    return {mhz,r,x,loadSWR:ratio(Math.sqrt(reflectedFraction)),swr:ratio(Math.sqrt(reflected)),
      reflected,delivered,relative:10*Math.log10(delivered)-(crossed ? 20 : 0)}
  })
}

export const reports = {
  mode:'No copy. Check the detector against the emission.',
  clipped:'The filter cuts off part of the wanted signal. Check width and centering.',
  overlap:'Adjacent energy passes through the filter. The weaker signal is buried.',
  copy:'Copy verified',
}

// Rectangular passband relative to the occupied center. Only the FM case feeds the packet trainer.
export function receive(data:boolean,mode:'FM'|'USB',width:number,offset:number) {
  const span = data ? 10 : 2.4
  const neighbor = data ? 9 : 4
  const low = offset-width/2
  const high = offset+width/2
  const outcome:keyof typeof reports = mode !== (data ? 'FM' : 'USB') ? 'mode'
    : low > -span/2 || high < span/2 ? 'clipped'
    : high >= neighbor ? 'overlap' : 'copy'
  const frame = data && outcome === 'copy'
    ? packet({baud:1200,battery:true,remote:false,attenuator:false},'PUMP TEST OK') : undefined
  return {low,high,span,neighbor,outcome,frame}
}
