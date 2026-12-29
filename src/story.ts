export const millcross = { khz: 146520, mode: 'FM' } as const
const tuning = (millcross.khz / 1000).toFixed(3) + ' MHz ' + millcross.mode

export const identify = 'Millcross, this is Northlight. Over.'
export const call = "Northlight, this is Rowan Hale at Millcross. We're here. I'll listen again in half an hour. Over."
export const acknowledgement = "Northlight, this is Millcross. I had to put my tea down. Both hands were shaking. How do you read me? Over."
export const report = 'Loud and clear. This is Northlight. Over.'
export const routeRequest = 'Can you still reach Riverbend by the old route? We have seed for them and no way to ask how much they need.'
const testimony = 'When dispatch went quiet, I thought our receiver had died too. Then I heard the farm net on that same battery radio. Right here in Millcross.'

export const ids = ['clue.e02', 'observation.millcross.first-reception', 'clue.e03', 'clue.e01'] as const
export type EvidenceId = typeof ids[number]
export interface Entry {
  id: EvidenceId
  minute: number
  source: string
  text: string
}

export const headings: Record<EvidenceId, string> = {
  'clue.e02': 'Measurement · Receiver supply',
  'observation.millcross.first-reception': 'Heard · One-way reception',
  'clue.e03': 'Confirmed · Two-way contact',
  'clue.e01': 'Witness account · Unconfirmed',
}

// Snapshot the words at discovery so later script edits cannot rewrite a player's log.
export function entry(id: EvidenceId, minute: number): Entry {
  switch (id) {
    case 'clue.e02':
      return { id, minute, source: 'Northlight workbench', text: '12 V before the fuse, 0 V after it. The open fuse explains this receiver fault.' }
    case 'observation.millcross.first-reception':
      return { id, minute, source: 'Millcross · ' + tuning, text: call }
    case 'clue.e03':
      return { id, minute, source: 'Northlight and Millcross · ' + tuning, text: [identify, acknowledgement, report, routeRequest].join('\n') }
    case 'clue.e01':
      return { id, minute, source: 'Rowan Hale · Millcross · ' + tuning, text: testimony }
  }
}
