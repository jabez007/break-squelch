export type Part = 'Fuse' | 'Lead'
export const probes = ['Supply', 'After fuse', 'Load input']
export type Prediction = 'halve' | 'double'
export type BenchAction = Prediction | number | Part | 'power' | 'load' | 'fit' | 'hint'

export interface Bench {
  fault: Part
  supply: number
  resistance: number
  on: boolean
  diagnosed: boolean
  fixed: boolean
  assisted: boolean
  missedDiagnosis?: boolean
  measured: boolean[]
  probe: number
  message: string
  prediction?: Prediction
}

export function startBench(fault: Part): Bench {
  return {
    fault, supply: fault === 'Fuse' ? 12 : 9, resistance: 24,
    on: true, diagnosed: false, fixed: false, assisted: false,
    measured: [false, false, false], probe: -1, message: '',
  }
}

// Series circuit with an ideal source, a grounded resistive load and one open.
export function circuit(b: Bench) {
  const source = b.on ? b.supply : 0
  const middle = !b.fixed && b.fault === 'Fuse' ? 0 : source
  const load = b.fixed ? source : 0
  return { volts: [source, middle, load], amps: load / b.resistance }
}

// Older assisted saves do not say whether the player submitted a wrong answer.
export function consultGuide(b: Bench): Bench {
  if (b.diagnosed || b.assisted) return b
  return { ...b, assisted: true, missedDiagnosis: false }
}

function diagnose(b: Bench, part: Part) {
  if (b.diagnosed) return b
  const i = part === 'Fuse' ? 0 : 1
  if (!b.on || !b.measured[i] || !b.measured[i + 1]) {
    return { ...b, assisted: true, missedDiagnosis: true, message: 'With power on, measure both ends of that part first.' }
  }
  if (part !== b.fault) {
    return { ...b, assisted: true, missedDiagnosis: true, message: 'Both ends have the same voltage. Find the drop before the load.' }
  }
  return { ...b, diagnosed: true, message: 'The full supply voltage drops across the open ' + part.toLowerCase() + '.' }
}

export function operate(b: Bench, action: BenchAction): Bench {
  if (typeof action === 'number') {
    if (!Number.isInteger(action) || !probes[action]) return b
    const measured = b.measured.map((seen, i) => seen || (i === action && b.on))
    return { ...b, measured, probe: action, message: b.on ? '' : 'The switch is open. All three points read zero.' }
  }
  switch (action) {
    case 'Lead':
    case 'Fuse':
      return diagnose(b, action)
    case 'power':
      return { ...b, on: !b.on, probe: -1, measured: [false, false, false], message: '' }
    case 'double':
    case 'halve': {
      if (!b.fixed || !b.on || b.prediction || b.resistance !== 24) return b
      const result = action === 'halve' ? 'You called it.' : 'Check the ammeter.'
      const message = result + ' At constant voltage, twice the resistance means half the current.'
      return { ...b, prediction: action, resistance: 48, message }
    }
    case 'load':
      if (!b.fixed || !b.on) return b
      return { ...b, resistance: b.resistance === 24 ? 48 : 24, message: '' }
    case 'fit':
      if (!b.diagnosed || b.fixed) return b
      if (b.on) return { ...b, message: 'Switch off the simulated supply before changing parts.' }
      return { ...b, fixed: true, message: 'Circuit connected. Switch on to check the current.' }
    case 'hint':
      if (b.diagnosed) return b
      return { ...consultGuide(b), message: 'Follow the voltage from left to right. The open part sits between the last high reading and the first zero.' }
  }
}
