import { z } from 'zod'
import type { Game } from './game.ts'
import { high, low, receive } from './radio.ts'

export const maxBytes = 16384
const flag = z.boolean()
const feedback = z.string().max(200)
function bench(fault: 'Lead' | 'Fuse', supply: number) {
  return z.strictObject({
    fault: z.literal(fault), supply: z.literal(supply), resistance: z.literal([24, 48]),
    prediction: z.enum(['halve', 'double']).optional(),
    on: flag, diagnosed: flag, fixed: flag, assisted: flag,
    measured: z.array(flag).length(3), probe: z.int().min(-1).max(2), message: feedback,
  }).refine(b => (!b.fixed || b.diagnosed) && (!b.prediction || b.fixed))
}

const schema = z.strictObject({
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

async function checksum(game: Game) {
  const bytes = new TextEncoder().encode(JSON.stringify(game))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('')
}

export async function encode(snapshot: Game) {
  const game = schema.parse(snapshot)
  return JSON.stringify({ mission: 'first-contact', version: 1, game, checksum: await checksum(game) })
}

export async function decode(raw: string): Promise<Game> {
  if (typeof raw !== 'string' || raw.length > maxBytes) throw Error('Invalid save size')
  const save = z.strictObject({
    mission: z.literal('first-contact'), version: z.literal(1), game: schema, checksum: z.string(),
  }).parse(JSON.parse(raw))
  if (save.checksum !== await checksum(save.game)) throw Error('Invalid checksum')
  return save.game
}
