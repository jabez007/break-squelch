import { z } from 'zod'
import type { Assessment } from './network.ts'

// Phrases are the smallest copyable unit. A missing phrase has neither words nor choices.
interface Script {
  parts:string[]
  alternatives:string[]
  gap:number
  voiced?:boolean
}
export const signals = {
  cart:{parts:['FOUR BAGS','MILL YARD','AT NOON'],alternatives:['SIX BAGS','EAST STEPS','AT DUSK'],gap:2},
  gate:{parts:['MEET AT GATE','BRAVO','AT NOON'],alternatives:['WAIT AT GATE','DELTA','AT DUSK'],gap:1},
  seeds:{parts:['OFFER SIX','SEED BAGS','AT LANDING'],alternatives:['OFFER TWO','BEAN SACKS','AT MILL'],gap:2,voiced:true},
  beans:{parts:['OFFER FOUR','BEAN SACKS','AT LANDING'],alternatives:['OFFER SIX','SEED BAGS','AT MILL'],gap:2},
  reply:{parts:['SEND FOUR','KEEP TWO','FOR MILL'],alternatives:['SEND TWO','KEEP FOUR','FOR LANDING'],gap:1,voiced:true},
  spare:{parts:['SEND THREE','KEEP ONE','FOR MILL'],alternatives:['SEND ONE','KEEP THREE','FOR LANDING'],gap:1},
  landing:{parts:['LOAD AT','EAST STEPS','AFTER DAWN'],alternatives:['UNLOAD AT','WEST STEPS','BEFORE DAWN'],gap:1},
  west:{parts:['LOAD AT','WEST STEPS','BEFORE DUSK'],alternatives:['UNLOAD AT','EAST STEPS','AFTER DUSK'],gap:1},
  watch:{parts:['HOLD CARTS','AT NORTH LANDING'],alternatives:['RELEASE CARTS','AT SOUTH LANDING'],gap:1,voiced:true},
  drill:{parts:['KEEP SOUTH RAMP','CLEAR'],alternatives:['KEEP NORTH RAMP','CLOSED'],gap:0},
} satisfies Record<string,Script>
export type SignalId = keyof typeof signals
export function wording(id:SignalId) { return signals[id].parts.join(' ') }

const level = z.int().min(3).max(9)
export const receptionRecord = z.strictObject({
  level,
  recovery:z.discriminatedUnion('kind',[
    z.strictObject({kind:z.literal('repeat'),minute:z.int().nonnegative(),khz:z.int().positive(),level}),
    z.strictObject({kind:z.literal('guide'),minute:z.int().nonnegative()}),
  ]).optional(),
})
export type Reception = z.infer<typeof receptionRecord>

// A brief overlap at the sender clips the original gate letter even on a clear path.
// Otherwise only the bottom two readable steps lose a phrase. An isolated
// repeat has enough redundancy anywhere above the existing FM threshold.
export function missing(id:SignalId,rx?:Reception) {
  return !!rx && !rx.recovery && (id === 'gate' || rx.level <= 4)
}

export function capture(signal:Assessment):Reception {
  if (!signal.heard) throw Error('No readable channel')
  return {level:signal.level}
}

export function clarify(rx:Reception,minute:number,signal?:Assessment):Reception {
  if (signal && signal.reason !== 'contact') return rx
  return {...rx,recovery:signal
    ? {kind:'repeat',minute,khz:signal.khz,level:signal.level}
    : {kind:'guide',minute}}
}

export interface Phrase {
  text:string
  clip?:string
  choices?:string[]
  obscured?:boolean
}

export function project(id:SignalId,rx?:Reception,original=false):Phrase[] {
  const script:Script = signals[id]
  const lost = missing(id,original && rx ? {level:rx.level} : rx)
  return script.parts.map((text,i) => {
    if (lost && i === script.gap) return {text:'[unclear]',obscured:true}
    const choices = [text,script.alternatives[i]]
    if ((i+id.length)%2) choices.reverse()
    // The gate call flows across all three phrases. The damaged take omits the identifying consonants.
    if (id==='gate' && i===0) return {text,choices,clip:lost ? 'gate-faded' : 'gate-clear'}
    return {text,choices,clip:script.voiced ? id+'-'+i : undefined}
  })
}

export function transcript(id:SignalId,rx?:Reception) {
  return project(id,rx).map(p => p.text).join(' ')
}

const numbers = ['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX']
export function normalizeCopy(text:string) {
  return text.toUpperCase().replace(/[.,!:;"]/g,' ').replace(/\b[0-6]\b/g,d=>numbers[Number(d)])
    .replace(/\b(?:THE|AT)\b/g,' ').replace(/\s+/g,' ').trim()
    .replace(/\bGATE B\b/g,'GATE BRAVO').replace(/\b12 NOON\b/g,'NOON')
}

// Use bounded equivalents. Never discard negations, reorder quantities or ignore uncertainty.
export function readbackMatches(expected:string,draft:string) {
  if (!draft.trim() || /[?\[\]]/.test(draft)) return false
  const actual = normalizeCopy(draft)
  const full = normalizeCopy(expected)
  if (actual === full) return true
  // The request supplies the opening verb. Keep every other fact in order,
  // including BEFORE/AFTER and which quantity to SEND or KEEP.
  return actual === full.replace(/^(MEET|OFFER|LOAD) /,'')
}
