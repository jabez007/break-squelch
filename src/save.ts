import { z } from 'zod'
import type { Game } from './game.ts'
import { entry, ids, type Entry } from './story.ts'
import { arrival, firstCall, onAir } from './schedule.ts'
import { high, low, receive } from './radio.ts'

export const maxBytes = 16384
const version = 3
export class NewerSaveError extends Error {}
const flag = z.boolean()
const feedback = z.string().max(200)
function bench(fault: 'Lead' | 'Fuse', supply: number) {
  return z.strictObject({
    fault: z.literal(fault), supply: z.literal(supply), resistance: z.literal([24, 48]),
    prediction: z.enum(['halve', 'double']).optional(),
    on: flag, diagnosed: flag, fixed: flag, assisted: flag, missedDiagnosis: flag.optional(),
    measured: z.array(flag).length(3), probe: z.int().min(-1).max(2), message: feedback,
  }).refine(b => (!b.fixed || b.diagnosed) && (!b.prediction || b.fixed)
    && (b.missedDiagnosis === undefined || b.assisted))
}

const original = z.strictObject({
  step: z.int().min(0).max(7), asked: flag,
  bench: bench('Fuse', 12), field: bench('Lead', 9),
  radio: z.strictObject({
    mode: z.enum(['AM', 'FM']), listening: flag,
    khz: z.int().min(low).max(high).multipleOf(5), squelch: z.int().min(0).max(10),
  }),
  packed: flag, away: flag, testing: flag, microphone: flag,
  connected: flag, called: flag, coached: flag, feedback,
}).refine(g => {
  if (g.bench.diagnosed !== (g.step >= 2)) return false
  if (g.step >= 3 && !(g.bench.fixed && g.bench.on)) return false
  if (g.packed && g.step < 5) return false
  if (g.away && (!g.packed || g.step !== 5)) return false
  if (g.testing && (!g.away || g.microphone)) return false
  if (g.microphone && !(g.packed && g.field.fixed && g.field.on)) return false
  if (g.step === 5 && g.microphone && !g.away) return false
  if (g.step >= 6 && !g.microphone) return false
  if (g.connected && g.step < 6) return false
  if (g.called && !(g.connected && g.radio.listening && receive(g.radio).readable)) return false
  return g.step !== 7 || g.called
})

type Original = z.infer<typeof original>
const minute = z.int().min(arrival).max(100_000_000)
const record = z.strictObject({
  id: z.enum(ids), minute, source: z.string().min(1).max(100), text: z.string().min(1).max(500),
})

function validJournal(g: Omit<Game, 'fieldStarted'>) {
  const count = g.step < 2 ? 0 : g.step < 5 ? 1 : g.step < 7 ? 2 : 3
  if (g.evidence.length !== count && !(g.step === 7 && g.evidence.length === 4)) return false
  if (g.called && !receive(g.radio, g.minute).readable) return false
  return g.evidence.every((item, i) =>
    item.id === ids[i] && item.minute <= g.minute &&
    (i === 0 || (item.minute >= g.evidence[i - 1].minute && onAir(item.minute)))
  )
}

const journal = original.safeExtend({ minute, evidence: z.array(record).max(ids.length) }).refine(validJournal)
const schema = journal.safeExtend({ fieldStarted: flag })
  .refine(g => (!g.fieldStarted || g.packed) && (g.fieldStarted || !(g.testing || g.field.diagnosed)))

// Version 1 saved milestones but no transcript. Preserve the observed actions
// without attributing new dialogue or testimony to an earlier playthrough.
function migrate(old: Original) {
  const evidence: Entry[] = []
  if (old.bench.diagnosed) evidence.push(entry('clue.e02', arrival))
  if (old.step >= 5) evidence.push({
    ...entry('observation.millcross.first-reception', firstCall),
    text: 'Voice received. The original save did not include a transcript.',
  })
  const contactTime = 19 * 60 + 25
  if (old.step === 7) evidence.push({
    ...entry('clue.e03', contactTime), text: 'Two-way contact. Signal report sent loud and clear.',
  })
  const time = old.step >= 6 ? contactTime : old.away ? firstCall + 15 : old.step >= 3 ? firstCall : arrival
  return { ...old, minute: time, evidence, feedback: '' }
}

async function checksum(game: Original) {
  const bytes = new TextEncoder().encode(JSON.stringify(game))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('')
}

export async function encode(snapshot: Game) {
  const game = schema.parse(snapshot)
  return JSON.stringify({ mission: 'first-contact', version, game, checksum: await checksum(game) })
}

export async function decode(raw: string): Promise<Game> {
  if (typeof raw !== 'string') throw Error('Invalid save')
  const data = JSON.parse(raw)
  if (data?.mission === 'first-contact' && Number.isInteger(data.version) && data.version > version) {
    throw new NewerSaveError('Update Break-Squelch to open this save')
  }
  if (raw.length > maxBytes) throw Error('Invalid save size')
  const header = { mission: z.literal('first-contact'), checksum: z.string() }
  const save = z.discriminatedUnion('version', [
    z.strictObject({ ...header, version: z.literal(1), game: original }),
    z.strictObject({ ...header, version: z.literal(2), game: journal }),
    z.strictObject({ ...header, version: z.literal(version), game: schema }),
  ]).parse(data)
  if (save.checksum !== await checksum(save.game)) throw Error('Invalid checksum')
  if (save.version === version) return save.game
  const game = save.version === 1 ? migrate(save.game) : save.game
  const field = game.field
  const fieldStarted = game.testing || field.diagnosed || field.assisted || field.probe >= 0 || !field.on
  return schema.parse({ ...game, fieldStarted })
}
