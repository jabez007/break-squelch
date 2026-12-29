import type { Game } from './game.ts'

interface Observation {
  group: string
  note: string
}

// Each task contributes at most one observation, even after retries or reloads.
export function practice(g: Game): Observation[] {
  const record: Observation[] = []
  const attempt = (help: boolean) => help ? 'With help.' : 'First try.'
  if (g.bench.diagnosed) {
    record.push({ group: 'T5A', note: 'Traced a 12 V drop to the open fuse. ' + attempt(g.bench.assisted) })
  }
  if (g.step >= 3) record.push({ group: 'T4A', note: 'Restored receiver power.' })
  if (g.bench.prediction) {
    const note = g.bench.prediction === 'halve'
      ? 'Predicted that doubling resistance would halve the current. The meter agreed.'
      : 'Predicted twice the current. At constant voltage, doubling resistance halved the current.'
    record.push({ group: 'T5D', note })
  }
  if (g.step >= 5) record.push({ group: 'T4B', note: 'Tuned and copied an FM signal.' })
  if (g.field.diagnosed) {
    record.push({ group: 'T7D', note: 'Located a broken lead in a different circuit. ' + attempt(g.field.assisted) })
  }
  if (g.step === 7) {
    record.push({ group: 'T2A', note: 'Listened, identified and replied. ' + (g.coached ? 'With feedback.' : 'First try.') })
  }
  return record
}
