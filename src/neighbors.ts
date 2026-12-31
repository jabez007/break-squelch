import { exchangeTime } from './echoRecord.ts'
import { refreshStation } from './traffic.ts'
import { town, type Town, type Neighbors } from './settlementRecord.ts'
import { encounter, type Reply } from './encounters.ts'
import type { Region } from './region.ts'

export type Destination = Town | 'Northlight'
export type VisitAction = Destination | Reply | 'tags'|'tally'|'propose'|'defer'|'resume'|'book'

export function roadsOpen(r:Region) {
  return !!exchangeTime(r) && r.site === 'Northlight' && r.view !== 'depot' &&
    !r.watch?.open && !r.toolkit?.active && (!r.echo || r.echo.view === 'closed')
}

export function journeyTime(r:Region,to:Destination) {
  const from = town(r) ?? 'Northlight'
  if (from === to) return 0
  if (from !== 'Northlight' && to !== 'Northlight') return 45
  return from === 'Millcross' || to === 'Millcross' ? 35 : 55
}

function visit(r:Region,to:Destination):Region {
  const travel = journeyTime(r,to)
  if (!travel) return r
  const minute = r.minute+travel
  const neighbors = {...r.neighbors}
  if (to !== 'Northlight') neighbors[to] ??= {first:minute}
  return refreshStation(r,{...r,minute,neighbors,view:to === 'Northlight' ? 'shack' : to})
}

function stores(n:Neighbors,action:VisitAction,minute:number):Neighbors {
  if (action === 'tags' || action === 'tally') return n[action] ? n : {...n,[action]:minute}
  if (action === 'propose' && n.Millcross?.met && n.tags && n.tally && !n.proposed) return {...n,proposed:minute}
  if (action === 'defer' && n.proposed && !n.deferred) return {...n,deferred:true}
  if (action === 'resume' && n.deferred) return {...n,deferred:undefined}
  return n
}

export function settle(r:Region,action:VisitAction):Region {
  if (!roadsOpen(r)) return r
  if (action === 'Northlight' || action === 'Millcross' || action === 'Riverbend') return visit(r,action)
  const place = town(r)
  if (!place) return r
  const n = r.neighbors!
  if (encounter(r,'person').replies?.some(reply => reply.id === action)) {
    return {...r,neighbors:{...n,[place]:{...n[place],met:r.minute}}}
  }
  const next = place === 'Millcross' ? stores(n,action,r.minute) : n
  return n === next ? r : {...r,neighbors:next}
}
