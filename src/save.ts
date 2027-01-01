import { validClosing } from './closing.ts'
import { quarryRecord, validQuarry } from './quarry.ts'
import { settlementRecord, town, towns, validNeighbors } from './settlementRecord.ts'
import { homeRecord, reviewAvailable } from './home.ts'
import { toolkitRecord, validToolkit } from './toolkit/book.ts'
import { validWatch, watchRecord } from './watchRecord.ts'
import { planning } from './technician/privileges.ts'
import { examRecord } from './technician/exam.ts'
import { echoRecord, validEcho } from './echoRecord.ts'
import { z } from 'zod'
import type { Game } from './game.ts'
import { band, millcross, riverbend, repeater } from './network.ts'
import { atDepot, type Region } from './region.ts'
import { trafficRecord, validTicket } from './trafficRecord.ts'
import { requestIds } from './trafficContent.ts'
import { ids } from './story.ts'
import { arrival } from './schedule.ts'
import { high, low } from './radio.ts'

export const maxBytes = 65536
const flag = z.boolean()
const feedback = z.string().max(200)
function bench(fault: 'Lead' | 'Fuse', supply: number) {
  return z.strictObject({
    fault: z.literal(fault), supply: z.literal(supply), resistance: z.literal([24, 48]),
    prediction: z.enum(['halve', 'double']).optional(),
    on: flag, diagnosed: flag, fixed: flag, assisted: flag, missedDiagnosis: flag,
    measured: z.array(flag).length(3), probe: z.int().min(-1).max(2), message: feedback,
  }).refine(b => (!b.fixed || b.diagnosed) && (!b.prediction || b.fixed)
    && (!b.missedDiagnosis || b.assisted))
}

const minute = z.int().min(arrival).max(100_000_000)
const record = z.strictObject({
  id: z.enum(ids), minute, source: z.string().min(1).max(100), text: z.string().min(1).max(500),
})

const firstContact = z.strictObject({
  minute, evidence: z.array(record).max(ids.length), fieldStarted: flag,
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
  if (g.called && !(g.connected && g.radio.listening)) return false
  return g.step !== 7 || g.called
}).refine(g => (!g.fieldStarted || g.packed) && (g.fieldStarted || !(g.testing || g.field.diagnosed)))
  .refine(validJournal)

function validJournal(g: Game) {
  const count = g.step < 2 ? 0 : g.step < 5 ? 1 : g.step < 7 ? 2 : 3
  if (g.evidence.length !== count && !(g.step === 7 && g.evidence.length === 4)) return false
  if (g.called && (g.radio.khz !== millcross.khz || g.radio.mode !== millcross.mode || g.radio.squelch > 9)) return false
  return g.evidence.every((item, i) =>
    item.id === ids[i] && item.minute <= g.minute &&
    (i === 0 || item.minute >= g.evidence[i - 1].minute)
  )
}

const rig = z.strictObject({
  khz: z.int().min(band.low).max(band.high).multipleOf(band.step), mode: z.enum(['FM','AM']),
  squelch: z.int().min(0).max(10), offset: z.literal([-600,0,600]), tone: z.literal([0,88.5,100]),
  watts: z.literal([0.25,1,5]), antenna: z.enum(['whip','vertical','beam']), placement: z.enum(['low','mast']),
})
const site = z.enum(['Northlight','Ridge'])
const reading = z.strictObject({
  station:z.enum(['Millcross','Riverbend']), via:flag,
  reason:z.enum(['input','detuned','offline','quiet','simplex-only','mode','remote','weak-rx','muted','offset','tone','weak-tx','contact']),
  dbm:z.number(), obstruction:z.number().nonnegative(),
})
const attempt = z.strictObject({
  rig, minute, site, online:flag, support:z.enum(['guided','feedback','independent']),
  reading,
})
const controller = z.strictObject({
  on:flag, diagnosed:flag, fixed:flag, guided:flag, missed:flag, measured:z.array(flag).length(4), message:feedback,
}).refine(c => !c.fixed || c.diagnosed)

function validLocation(r:Region) {
  if (r.view === 'repair') return r.site === 'Ridge'
  if ((atDepot(r) || town(r)) && (r.watch?.open || r.toolkit?.active || (r.echo && r.echo.view !== 'closed'))) return false
  return r.view === 'radio' || r.site === 'Northlight'
}

function validRegion(r: Region) {
  if (!validLocation(r)) return false
  if (r.home?.reviewed && !reviewAvailable(r)) return false
  if (r.home?.checkIn && r.home.checkIn > r.minute) return false
  if (r.completedAt !== null && (!r.relay || r.completedAt < r.relay.minute || r.completedAt > r.minute)) return false
  if (r.relay && r.site === 'Northlight' && !r.completedAt) return false
  return [r.trial,r.direct,r.relay,r.last].every(log =>
    !log || (log.minute <= r.minute && (!log.online || r.controller.fixed))
  )
}

// Validate the recorded channel and exchange without replaying propagation or station watches.
const trial = attempt.refine(a => a.rig.khz === riverbend &&
  a.reading.station === 'Riverbend' && !a.reading.via && a.reading.reason !== 'quiet')
const contact = attempt.refine(a => a.rig.mode === 'FM' &&
  a.reading.station === 'Riverbend' && a.reading.reason === 'contact')

const region = z.strictObject({
  minute, site, view:z.enum(['radio','repair','lab','shack','depot','Quarry',...towns]), rig, controller, lab:bench('Fuse',12),
  guided:flag, missed:flag, completedAt:minute.nullable(),
  prediction:z.strictObject({choice:z.enum(['stronger','weaker']),before:z.number(),after:z.number()}).nullable(),
  trial:trial.nullable(),
  direct:contact.refine(a => a.rig.khz === riverbend && a.rig.offset === 0 && !a.reading.via).nullable(),
  relay:contact.refine(a => a.online && a.rig.khz === repeater.output && a.rig.khz + a.rig.offset === repeater.input
    && a.rig.tone === repeater.tone && a.reading.via).nullable(),
  last:attempt.nullable(),
  heardAt:minute.optional(), traffic:trafficRecord.optional(),echo:echoRecord.optional(),watch:watchRecord.optional(),
  closing:z.strictObject({
    role:z.enum(['operate','listen']),
    exchange:z.strictObject({minute,rig,online:flag,level:z.int().min(1).max(9)}).optional(),
    answer:z.enum(['tea','stay','tomorrow']).optional(),
  }).optional(),
  quarry:quarryRecord.optional(), toolkit:toolkitRecord.optional(), home:homeRecord.optional(), neighbors:settlementRecord.optional(),
}).refine(validRegion).refine(validQuarry).refine(validClosing).refine(validNeighbors).refine(validEcho).refine(validWatch).refine(validToolkit).refine(r => !r.heardAt || r.heardAt <= r.minute)
  .refine(r => !r.traffic || (!!r.completedAt && requestIds.every(id =>
    validTicket(id,r.traffic![id],r.completedAt!,r.minute))))

const schema = firstContact.safeExtend({region:region.optional(),exam:examRecord.optional(),plans:planning.optional()})
  .refine(g => !g.region || (g.step === 7 && g.region.minute >= g.minute))
const version = 6
export class UnsupportedSaveError extends Error {}
export class NewerSaveError extends UnsupportedSaveError {}
const saveFile = z.strictObject({version:z.literal(version), game:schema, checksum:z.string()})

async function checksum(game: Game) {
  const bytes = new TextEncoder().encode(JSON.stringify(game))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('')
}

export async function encode(snapshot: Game) {
  const game = schema.parse(snapshot)
  return JSON.stringify({ version, game, checksum: await checksum(game) })
}

export async function decode(raw: string): Promise<Game> {
  if (typeof raw !== 'string') throw Error('Invalid save')
  const data = JSON.parse(raw)
  if (Number.isInteger(data?.version) && data.version > version) {
    throw new NewerSaveError('This save requires a newer version of Break-Squelch. Update the game to resume.')
  }
  if (Number.isInteger(data?.version) && data.version !== version) {
    throw new UnsupportedSaveError('Unsupported development save. This build accepts only format '+version+'.')
  }
  if (raw.length > maxBytes) throw Error('Invalid save')
  const save = saveFile.parse(data)
  if (save.checksum !== await checksum(save.game)) throw Error('Invalid checksum')
  return save.game
}
