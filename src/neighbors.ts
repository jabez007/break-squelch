import { service } from './service.ts'
import { signed } from './toolkit/book.ts'
import { openingTime } from './home.ts'
import { exchangeTime } from './echoRecord.ts'
import { refreshStation } from './traffic.ts'
import { cartMinutes, quarryMinutes, landingProof, nextCart, town, type Town, type Neighbors } from './settlementRecord.ts'
import { visits, encounter, type Reply, type Decision } from './encounters.ts'
import type { Region } from './region.ts'

export type Destination = Town | 'Quarry' | 'Northlight'
export type VisitAction = Destination | Reply | Decision | 'tags'|'tally'

export function roadsOpen(r:Region) {
  return !!exchangeTime(r) && r.site === 'Northlight' && r.view !== 'depot' &&
    !r.watch?.open && !r.toolkit?.active && (!r.echo || r.echo.view === 'closed')
}

export function journeyTime(r:Region,to:Destination) {
  const from = r.view==='Quarry' ? r.view : town(r) ?? 'Northlight'
  if (from === to) return 0
  if (from==='Quarry' || to==='Quarry') return quarryMinutes
  if (from !== 'Northlight' && to !== 'Northlight') return cartMinutes
  return from === 'Millcross' || to === 'Millcross' ? 35 : 55
}

function visit(r:Region,to:Destination):Region {
  const travel = journeyTime(r,to)
  if (!travel) return r
  if (r.view==='Quarry') r = service(r,r.quarry?.ben ? 'ben' : 'stores','defer').region
  const arrival = r.minute+travel
  const minute = to === 'Northlight' ? arrival : openingTime(arrival)
  if (to==='Quarry') {
    if (!signed(r)) return r
    return refreshStation(r,{...r,minute,view:to,quarry:r.quarry ?? {first:minute}})
  }
  const neighbors = {...r.neighbors}
  if (to !== 'Northlight') neighbors[to] ??= {first:minute}
  return refreshStation(r,{...r,minute,neighbors,view:to === 'Northlight' ? 'shack' : to})
}

function decide(r:Region,n:Neighbors,action:Decision):Region {
  const minute = r.minute
  const next = {...n}
  switch (action) {
    case 'remember': next.memory = minute; break
    case 'show-tally': next.told = minute; break
    case 'propose': next.proposed = minute; break
    case 'defer': next.deferred = true; break
    case 'resume': delete next.deferred; break
    case 'book':
      delete next.slip
      next.booking = {at:nextCart(minute),confirmed:minute,by:'landing'}
      break
    case 'wait-cart': return refreshStation(r,{...r,minute:n.booking!.at})
    case 'load': next.loaded = minute; break
    case 'receipt': next.receipt = minute; break
    case 'plan': next.plan = minute; break
    case 'retry': delete next.filed; break
    case 'second': next.second = minute; break
    case 'use-log': {
      const prior = landingProof(r)!
      next.fallback = {site:prior.site,minute:prior.minute}
      break
    }
    case 'file': next.filed = minute; break
  }
  return {...r,neighbors:next}
}

export function settle(r:Region,action:VisitAction):Region {
  if (!roadsOpen(r)) return r
  if (action === 'Quarry' || action === 'Northlight' || action === 'Millcross' || action === 'Riverbend') return visit(r,action)
  const place = town(r)
  if (!place) return r
  const n = r.neighbors!
  if (encounter(r,'person').replies?.some(reply => reply.id === action)) {
    return {...r,neighbors:{...n,[place]:{...n[place],met:r.minute}}}
  }
  if (place === 'Millcross' && (action === 'tags' || action === 'tally')) {
    return n[action] ? r : {...r,neighbors:{...n,[action]:r.minute}}
  }
  // Recheck the same authored choices rendered by the scene, including on stale clicks.
  const choice = visits[place].choices(r).find(c => c.action === action)
  return choice ? decide(r,n,choice.action) : r
}
