import { z } from 'zod'

const warning = {
  origin:'Bellweather duty register',
  text:'D−1 · Severe space weather warning received. D0 · Long Storm. Dispatch lost power across three districts as the storm struck. Northlight line down.',
  limit:'District reports share one register. The desk clock stopped during the outage.',
}
const records = {
  'clue.e06':{
    origin:'Quarry workshop',source:'E06 · Repair ledger on loan',
    text:'D+3 · Two mains sets still dead. Battery set working. Exchanged reports with Northlight. D+14 · Sent another request for spares.',
    limit:'One workshop sample. No delivery receipt.',
  },
  'clue.e07':{...warning,source:'E07 · Duty desk packet'},
  'copy.e07':{...warning,source:'Carbon copy · Duty desk packet'},
  'clue.e08':{
    origin:'Continuity dispatch',source:'E08 · Bulletin 47 fragment',
    text:'[…] bulletin forty-seven. Regional restoration not confirmed. Local operators: preserve your observations. Continue coordination […]',
    limit:'Receive-only non-amateur traffic. Filed with D+11 to D+24 dispatches. Exact date and sender unverified.',
  },
  'clue.e09':{
    origin:'Ev Calder',source:'E09 · Northlight operator log',
    text:'D0 · Storm warning, then the lights went. D+3 · Copied the Quarry report and answered on the portable. Month 2 · I shut down our relay to save the battery.',
    limit:'Ev recorded local days. We cannot match the exact hour to the duty desk.',
  },
}

export const claims = {
  storm:'D0 · The Long Storm disrupted power and dispatch across several districts.',
  silence:'D0 onward · All local radio communication ceased.',
  recovery:'D+3 onward · Local radio survived and organized recovery efforts continued.',
  restored:'Regional restoration was confirmed.',
}
export type Claim = keyof typeof claims
export type RecordId = keyof typeof records
export const recordId = z.enum(Object.keys(records) as RecordId[])
const line = z.string().min(1).max(360)
export const archiveEntry = z.strictObject({
  id:recordId,minute:z.int().nonnegative(),origin:line,source:line,text:line,limit:line,
}).refine(item => item.origin === records[item.id].origin)
export type Artifact = z.infer<typeof archiveEntry>
export const conclusion = z.strictObject({
  claim:z.enum(['storm','recovery']),minute:z.int().nonnegative(),text:line,links:z.tuple([recordId,recordId]),
})
export type Conclusion = z.infer<typeof conclusion>

export function collect(id:RecordId,minute:number):Artifact {
  return {id,minute,...records[id]}
}

// Only an attribution or a documented observation establishes a relationship.
export function relationship(a:RecordId,b:RecordId) {
  if (a === b) return 'same'
  const ids = [a,b]
  if (ids.includes('clue.e07') && ids.includes('copy.e07')) return 'copy'
  if ((ids.includes('clue.e07') || ids.includes('copy.e07')) && ids.includes('clue.e09')) return 'independent'
  if (ids.includes('clue.e06') && ids.includes('clue.e08')) return 'independent'
  if (ids.includes('clue.e06') && ids.includes('clue.e09')) return 'shared-call'
  return 'unknown'
}

// A carbon copy can stand in for the original, never for a second witness.
export function compare(claim:Claim,a:Artifact,b:Artifact) {
  if (relationship(a.id,b.id) === 'copy' || a.id === b.id) return 'These records share the same source. Find an independent account.'
  const from = (id:RecordId) => [a.origin,b.origin].includes(records[id].origin)
  switch (claim) {
    case 'storm': return from('clue.e07') && from('clue.e09') ? null
      : 'Match a dated warning and interruption report with a local operator’s own observation that day.'
    case 'recovery': return from('clue.e06') && from('clue.e08') ? null
      : 'Look for a working radio after D0 and a separate dispatch showing continued coordination.'
    case 'silence': return from('clue.e06') || from('clue.e09')
      ? 'A working link on D+3 contradicts a total loss of radio.' : 'Two records cannot establish that every local radio failed.'
    case 'restored': return from('clue.e08')
      ? 'Restoration was unconfirmed. A request to coordinate is not a service report.' : 'Neither record establishes regional restoration.'
  }
}

export function validConclusion(records:Artifact[],item:Conclusion) {
  const [a,b] = item.links.map(id => records.find(r => r.id === id && r.minute <= item.minute))
  return item.text === claims[item.claim] && !!a && !!b && !compare(item.claim,a,b)
}
