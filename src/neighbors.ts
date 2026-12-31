import { exchangeTime } from './echoRecord.ts'
import { refreshStation } from './traffic.ts'
import { cartMinutes, landingProof, nextCart, town, type Town, type Neighbors } from './settlementRecord.ts'
import { cartState, encounter, type Reply } from './encounters.ts'
import type { Region } from './region.ts'

export type Destination = Town | 'Northlight'
export type VisitAction = Destination | Reply | 'tags'|'tally'|'propose'|'defer'|'resume'|'book'|'wait-cart'|'load'|'receipt'
  | 'plan'|'file'|'retry'|'use-log'|'second'

export function roadsOpen(r:Region) {
  return !!exchangeTime(r) && r.site === 'Northlight' && r.view !== 'depot' &&
    !r.watch?.open && !r.toolkit?.active && (!r.echo || r.echo.view === 'closed')
}

export function journeyTime(r:Region,to:Destination) {
  const from = town(r) ?? 'Northlight'
  if (from === to) return 0
  if (from !== 'Northlight' && to !== 'Northlight') return cartMinutes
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
  if (action === 'defer' && !n.booking && n.proposed && !n.deferred) return {...n,deferred:true}
  if (action === 'resume' && n.deferred) return {...n,deferred:undefined}
  return n
}

function moveCart(r:Region,action:VisitAction):Region {
  const n = r.neighbors!
  const step = cartState(r)
  if (town(r) === 'Riverbend') {
    if (action === 'book' && n.Riverbend?.met && (step === 'pending' || step === 'missed')) {
      const neighbors = {...n}
      delete neighbors.slip
      return {...r,neighbors:{...neighbors,booking:{at:nextCart(r.minute),confirmed:r.minute,by:'landing'}}}
    }
    if (action === 'receipt' && step === 'arrived') return {...r,neighbors:{...n,receipt:r.minute}}
  } else {
    if (action === 'wait-cart' && step === 'scheduled') return refreshStation(r,{...r,minute:n.booking!.at})
    if (action === 'load' && step === 'ready') return {...r,neighbors:{...n,loaded:r.minute}}
  }
  return r
}

function routes(r:Region,n:Neighbors,action:VisitAction):Neighbors {
  if (!n.Riverbend?.met) return n
  if (action === 'plan' && !n.plan) return {...n,plan:r.minute}
  if (!n.plan) return n
  if (n.filed) {
    if (action === 'retry' && !n.fallback) return {...n,filed:undefined}
    if (action === 'second' && n.fallback && !n.second) return {...n,second:r.minute}
    return n
  }
  const prior = landingProof(r)
  if (action === 'use-log' && !n.fallback && prior) return {...n,fallback:{site:prior.site,minute:prior.minute}}
  if (action === 'file' && (n.fallback || n.limit)) return {...n,filed:r.minute}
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
  if (action === 'book' || action === 'load' || action === 'receipt' || action === 'wait-cart') return moveCart(r,action)
  const next = place === 'Millcross' ? stores(n,action,r.minute) : routes(r,n,action)
  return n === next ? r : {...r,neighbors:next}
}
