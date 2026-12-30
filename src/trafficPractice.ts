import { type Message } from './trafficRecord.ts'
import { type RequestId, requests } from './trafficContent.ts'

export const curriculum = 'Technician 2026–2030'

export function demonstrations(id:RequestId, message:Message) {
  const observations = []
  const {received,copy,sent,ack} = message
  if (requests[id].directOnly && message.origin === requests[id].from) {
    observations.push({group:'T2A',support:received.support,
      note:'Direct check from ' + received.site + ' using the ' + received.antenna + ' at ' + received.watts + ' W.'})
  }
  if (copy) {
    if (message.rx?.recovery?.kind === 'repeat') observations.push({group:'T2C',support:copy.support,
      note:'Requested a repeat from the origin and verified the readback.'})
    if (id === 'gate') observations.push({group:'T1A',support:copy.support,note:'Read back a phonetic gate identifier.'})
    observations.push({group:'T2C',support:copy.support,note:message.rx ? 'Read back the checked details.' : 'Recorded the complete text in order.'})
  }
  if (sent) observations.push({group:sent.via ? 'T2B' : 'T2A',support:sent.support,
    note:'Relayed the checked copy ' + (sent.via ? 'via Alder.' : 'on simplex.')})
  if (ack) observations.push({group:'T2C',support:ack.support,note:'Obtained acknowledgment from the addressed station.'})
  return observations
}
