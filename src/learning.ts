import type { Game } from './game.ts'
import type { Bench } from './bench.ts'

export const supportLabels = {guided:'Guided',feedback:'Feedback-assisted',independent:'Independent'}
export type Support = keyof typeof supportLabels

export function supportLevel(guided:boolean, missed:boolean): Support {
  return guided ? 'guided' : missed ? 'feedback' : 'independent'
}

interface Success {
  support: 'guided' | 'independent'
  firstAttempt?: boolean
}

interface Observation {
  group: string
  note: string
  success?: Success
}

function diagnosis(bench: Bench, guidedByEv: boolean): Success {
  const support = guidedByEv || bench.assisted ? 'guided' : 'independent'
  return { support, firstAttempt: !bench.missedDiagnosis }
}

// Each task contributes at most one observation, even after retries or reloads.
export function practice(g: Game): Observation[] {
  const record: Observation[] = []
  if (g.bench.diagnosed) {
    record.push({ group: 'T5A', note: 'Traced a 12 V drop to the open fuse.', success: diagnosis(g.bench, true) })
  }
  if (g.step >= 3) record.push({ group: 'T4A', note: 'Restored receiver power.', success: { support: 'guided' } })
  if (g.bench.prediction) {
    const correct = g.bench.prediction === 'halve'
    const note = correct
      ? 'Predicted that doubling resistance would halve the current. The meter agreed.'
      : 'Predicted twice the current. At constant voltage, doubling resistance halved the current.'
    record.push({ group: 'T5D', note, success: correct ? { support: 'guided', firstAttempt: true } : undefined })
  }
  if (g.step >= 5) record.push({ group: 'T4B', note: 'Tuned and copied an FM signal.', success: { support: 'guided' } })
  if (g.field.diagnosed) {
    record.push({ group: 'T7D', note: 'Located a broken lead in a different circuit.', success: diagnosis(g.field, false) })
  }
  if (g.step === 7) {
    record.push({
      group: 'T2A', note: 'Listened, identified and replied.',
      success: { support: 'guided', firstAttempt: !g.coached },
    })
  }
  return record
}
