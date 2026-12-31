import { supportLevel } from './learning.ts'
import { cartState } from './encounters.ts'
import { riverbend, assess } from './network.ts'
import { capture, clarify, missing, readbackMatches, wording } from './reception.ts'
import { online, type Region } from './region.ts'
import { nextCart, type Neighbors } from './settlementRecord.ts'
import { dispatch } from './traffic.ts'

export type ContactAction = 'probe'|'ask'|'repeat'|'guide'|'confirm'|{write:string}

export function needsCheck(n:Neighbors) {
  return !!n.plan && ((!n.filed && !n.fallback) || (!!n.second && !n.other))
}

export function canAsk(r:Region) {
  return cartState(r) === 'pending' || cartState(r) === 'missed'
}

export function currentSlip(r:Region) {
  const s = r.neighbors?.slip
  return s && nextCart(s.minute) === nextCart(r.minute) && !r.neighbors?.booking ? s : undefined
}

// An explicit field test logs the actual call, never the map's estimate.
function probe(r:Region,n:Neighbors):Region {
  if (!needsCheck(n) || r.rig.khz !== riverbend || n.fallback?.site === r.site) return r
  const called = dispatch(r,'call')
  const result = called.last!.reading.reason
  const point = {minute:r.minute,site:r.site}
  if (result === 'contact') {
    const evidence = n.second ? {other:point} : {fallback:point}
    return {...called,neighbors:{...n,...evidence}}
  }
  // A failed optional check never invalidates the first verified position.
  if (n.second) return called
  switch (result) {
    case 'quiet': case 'mode': case 'weak-rx': case 'muted': case 'offset': case 'weak-tx':
      return {...called,neighbors:{...n,limit:{...point,reason:result}}}
    default: return called
  }
}

function arrange(r:Region,n:Neighbors,a:Exclude<ContactAction,'probe'>):Region {
  const slip = currentSlip(r)
  const signal = assess(r.rig,r.site,r.minute,online(r))
  const linked = signal.station === 'Riverbend' && signal.reason === 'contact'
  if (!slip) {
    if (a !== 'ask' || !linked) return r
    // Every crew slot uses the same words. Midnight can't turn a reveal into independent work.
    const neighbors = {...n}
    delete neighbors.booking
    neighbors.slip = {minute:r.minute,rx:capture(signal),draft:'',
      corrected:!!n.slip?.corrected,guided:!!n.slip?.guided}
    return {...dispatch(r,'call'),neighbors}
  }
  if (typeof a === 'object') return {...r,neighbors:{...n,slip:{...slip,draft:a.write.slice(0,90)}}}
  const gap = missing('cart',slip.rx)
  if (a === 'repeat' || a === 'guide') {
    if (slip.rx.recovery || (a === 'guide' ? !gap : !linked)) return r
    const rx = clarify(slip.rx,r.minute,a === 'repeat' ? signal : undefined)
    const station = a === 'repeat' ? dispatch(r,'call') : r
    return {...station,neighbors:{...n,slip:{...slip,rx,guided:slip.guided || a === 'guide'}}}
  }
  if (a !== 'confirm' || !linked) return r
  if (gap || !readbackMatches(wording('cart'),slip.draft)) return {...r,neighbors:{...n,slip:{...slip,corrected:true}}}
  const booking = {at:nextCart(r.minute),confirmed:r.minute,by:'radio' as const}
  const firstCopy = n.firstCopy ?? {minute:r.minute,site:r.site,khz:r.rig.khz,support:supportLevel(slip.guided,slip.corrected)}
  return {...dispatch(r,'call'),neighbors:{...n,booking,firstCopy}}
}

export function operateVisit(r:Region,a:ContactAction):Region {
  const n = r.neighbors
  if (!n || r.view !== 'radio' || r.watch?.open || r.toolkit?.active || (r.echo && r.echo.view !== 'closed')) return r
  if (a === 'probe') return probe(r,n)
  return canAsk(r) ? arrange(r,n,a) : r
}
