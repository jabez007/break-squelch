import { operateVisit } from '../src/settlementRadio.ts'
import { missing } from '../src/reception.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { pendingReceipt, complete } from './checkpoints.ts'
import { afterWatch } from './signed.ts'
import { dispatch } from '../src/traffic.ts'
import { encode, decode } from '../src/save.ts'
import { settle, type VisitAction } from '../src/neighbors.ts'
import { encounter, collection, routePlan } from '../src/encounters.ts'
import { regionalPractice, type Region } from '../src/region.ts'

const start = () => complete(pendingReceipt().region)
const follow = (r:Region,...actions:VisitAction[]) => actions.reduce(settle,r)
const mill = (r=start()) => follow(r,'Millcross','hello','tally','tags','propose')

test('Only the acknowledged agreement opens the roads. Travel and meeting are distinct',async () => {
  const before = pendingReceipt().region
  assert.equal(settle(before,'Millcross'),before)
  const r = start()
  const visit = settle(r,'Millcross')
  assert.equal(encounter(visit,'person').clip,'rowan-meet')
  assert.equal(dispatch(visit,'call'),visit)
  assert.equal(dispatch(visit,'shack'),visit)
  assert.equal(settle(visit,'propose'),visit)
  const met = follow(visit,'hello','Northlight','Millcross')
  assert.equal(encounter(met,'person').clip,undefined)
  assert.deepEqual(met.traffic?.seeds.messages,r.traffic?.seeds.messages)
  assert.equal(collection(mill()).status,'waiting')
  const deferred = settle(mill(),'defer')
  assert.equal(collection(deferred).status,'deferred')
  assert.equal(settle(deferred,'book'),deferred)
  assert.equal(collection(settle(deferred,'resume')).status,'waiting')
  const game = afterWatch()
  const save = await encode({...game,region:mill(game.region)})
  assert.deepEqual((await decode(save)).region?.watch,game.region.watch)
})

test('A crew slot can lapse. Waiting never loads a cart or verifies a receipt',async () => {
  const g = afterWatch()
  const first = follow(g.region,'Riverbend','hello','book')
  assert.equal(first.neighbors?.booking,undefined)
  const agreed = follow(mill(first),'Riverbend','book')
  assert.equal(settle(agreed,'book'),agreed)
  const slot = agreed.neighbors!.booking!.at
  const late = settle({...agreed,minute:slot+30},'Millcross')
  assert.equal(settle(late,'load'),late)
  const booked = follow(late,'Riverbend','book','Millcross')
  assert.equal(booked.neighbors!.booking!.at,slot+1440)
  const ready = settle(booked,'wait-cart')
  assert.equal(ready.neighbors?.loaded,undefined)
  assert.match(encounter(ready,'person').text,/cart is here/)
  const loaded = settle(ready,'load')
  assert.equal(settle(loaded,'load'),loaded)
  assert.equal(settle(loaded,'receipt'),loaded)
  const dock = settle(loaded,'Riverbend')
  assert.equal(dock.neighbors?.receipt,undefined)
  const done = settle(dock,'receipt')
  assert.equal(collection(done).status,'resolved')
  assert.doesNotMatch(collection(done).note,/Rowan has/)
  assert.equal(settle(done,'receipt'),done)
  const home = settle(done,'Millcross')
  assert.equal(encounter(home,'person').clip,undefined)
  const told = settle(home,'show-tally')
  assert.equal(encounter(told,'person').clip,'rowan-receipt')
  assert.equal(settle(told,'show-tally'),told)
  assert.equal((await decode(await encode({...g,region:told}))).region?.neighbors?.told,home.minute)
  await assert.rejects(encode({...g,region:{...home,neighbors:{...home.neighbors,told:1}}}))
  const resumed = await decode(await encode({...g,region:done}))
  assert.deepEqual(resumed.region?.watch,g.region.watch)
  assert.deepEqual(resumed.region?.neighbors,done.neighbors)
  await assert.rejects(encode({...g,region:{...done,neighbors:{...done.neighbors,loaded:undefined}}}))
})

function onAir(r:Region,khz=146550) {
  return dispatch(dispatch(dispatch(r,'radio'),{tune:{khz,offset:khz===146550 ? 0 : -600}}),'wait')
}

test('The spoken slot needs a viable path and an accurate, recovered readback',async () => {
  const g = pendingReceipt()
  const home = follow(mill(complete(g.region)),'Northlight')
  const radio = dispatch(home,'radio')
  const wrong = operateVisit(radio,'ask')
  assert.equal(wrong.neighbors?.slip,undefined)
  const air = onAir(home)
  const heard = operateVisit(air,'ask')
  assert.ok(missing('cart',heard.neighbors!.slip!.rx))
  const guess = operateVisit(heard,{write:'4 bags mill yard noon'})
  const bad = operateVisit(guess,'confirm')
  assert.equal(bad.neighbors?.booking,undefined)
  const saved = (await decode(await encode({...g,region:bad}))).region!
  const muted = dispatch(saved,{tune:{squelch:10}})
  assert.equal(operateVisit(muted,'repeat').neighbors?.slip?.rx.recovery,undefined)
  const corrected = operateVisit(saved,'repeat')
  assert.equal(operateVisit(operateVisit(corrected,{write:'four bags?'}),'confirm').neighbors?.booking,undefined)
  const confirmed = operateVisit(corrected,'confirm')
  assert.equal(confirmed.neighbors?.booking?.by,'radio')
  assert.equal(confirmed.neighbors?.slip?.rx.recovery?.kind,'repeat')
  assert.equal(operateVisit(confirmed,'confirm'),confirmed)
  assert.equal(confirmed.neighbors?.loaded,undefined)
  assert.equal((await decode(await encode({...g,region:confirmed}))).region?.neighbors?.booking?.by,'radio')
  for (const slip of [
    {...confirmed.neighbors!.slip!,draft:'SIX BAGS MILL YARD AT NOON'},
    {...confirmed.neighbors!.slip!,rx:{level:3}},
  ]) await assert.rejects(encode({...g,region:{...confirmed,neighbors:{...confirmed.neighbors,slip}}}))
  const assisted = operateVisit(operateVisit(guess,'guide'),'confirm')
  assert.equal(assisted.neighbors?.slip?.rx.recovery?.kind,'guide')
  assert.equal(regionalPractice(assisted).at(-1)?.support,'guided')
  assert.equal(regionalPractice(confirmed).at(-1)?.support,'feedback')
  const strong = operateVisit(onAir(home,146940),'ask')
  assert.equal(missing('cart',strong.neighbors?.slip?.rx),false)
  assert.equal(operateVisit({...strong,minute:strong.minute+1440},'confirm').neighbors?.booking,undefined)
})

test('A limitation is honest, recoverable and distinct from a second site',async () => {
  const g = pendingReceipt()
  const home = follow(complete(g.region),'Riverbend','hello','plan','Northlight')
  const relay = operateVisit(onAir(home,146940),'probe')
  assert.equal(relay.neighbors?.fallback,undefined)
  const air = onAir(home)
  const weak = operateVisit(dispatch(air,{tune:{watts:0.25}}),'probe')
  assert.equal(weak.neighbors?.limit?.reason,'weak-tx')
  const limitation = follow(weak,'Riverbend','file')
  assert.equal(routePlan(limitation).status,'resolved')
  assert.equal(limitation.neighbors?.fallback,undefined)
  const retry = follow(limitation,'retry','Northlight')
  const proof = operateVisit(dispatch(onAir(retry),{tune:{watts:5}}),'probe')
  assert.equal(proof.neighbors?.fallback?.site,'Northlight')
  const filed = follow(proof,'Riverbend','file')
  assert.equal(encounter(filed,'person').clip,'nia-route')
  const second = follow(filed,'second','Northlight')
  assert.equal(operateVisit(onAir(second),'probe').neighbors?.other,undefined)
  const ridge = onAir(dispatch(second,'travel'))
  const failed = operateVisit(dispatch(ridge,{tune:{mode:'AM'}}),'probe')
  assert.deepEqual(failed.neighbors,ridge.neighbors)
  assert.equal(failed.last?.reading.reason,'mode')
  const done = operateVisit(ridge,'probe')
  assert.equal(done.neighbors?.other?.site,'Ridge')
  assert.equal(operateVisit(done,'probe'),done)
  assert.deepEqual((await decode(await encode({...g,region:done}))).region?.neighbors,done.neighbors)
})

test('The first landing watch supplies a site, even during a later practice round',async()=>{
  const g = pendingReceipt()
  const air = onAir(complete(g.region))
  const task = (op:'accept'|'receive'|'record'|'send'|'ack'|'clarify'|'repeat') => ({request:'landing' as const,op})
  const heard = dispatch(dispatch(dispatch(air,'monitor'),task('accept')),task('receive'))
  const clear = dispatch(heard,task('clarify'))
  const copied = dispatch(dispatch(clear,{request:'landing',op:'write',text:'LOAD AT EAST STEPS AFTER DAWN'}),task('record'))
  const mill = dispatch(dispatch(copied,{tune:{khz:146520}}),'wait')
  const done = dispatch(dispatch(mill,task('send')),task('ack'))
  const drill = dispatch(dispatch(done,'wait'),task('repeat'))
  assert.equal(drill.traffic?.landing.round,2)
  const filed = follow(drill,'Riverbend','hello','plan','use-log','file')
  assert.equal(filed.neighbors?.fallback?.minute,heard.minute)
  assert.deepEqual(filed.traffic?.landing.first,done.traffic?.landing.messages)
  assert.equal(filed.neighbors?.loaded,undefined)
  assert.equal(settle(filed,'file'),filed)
  await assert.rejects(encode({...g,region:{...filed,neighbors:{...filed.neighbors,fallback:undefined}}}))
  await assert.rejects(encode({...g,region:{...filed,neighbors:{...filed.neighbors,other:filed.neighbors!.fallback}}}))
  await decode(await encode({...g,region:filed}))
})

test('A missed slot and rebooking at the dock preserve the first assisted readback',async()=>{
  const g = pendingReceipt()
  const heard = operateVisit(onAir(follow(mill(complete(g.region)),'Northlight')),'ask')
  const helped = operateVisit(heard,'guide')
  const expired = {...helped,minute:helped.minute+1440}
  const fresh = operateVisit(expired,'ask')
  const clear = operateVisit(fresh,'repeat')
  const booked = operateVisit(operateVisit(clear,{write:'four bags mill yard noon'}),'confirm')
  const proof = regionalPractice(booked).at(-1)
  assert.equal(proof?.support,'guided')
  const late = {...booked,minute:booked.neighbors!.booking!.at+30}
  const changed = follow(late,'Riverbend','hello','book')
  assert.equal(changed.neighbors?.booking?.by,'landing')
  const restored = await decode(await encode({...g,region:changed}))
  assert.deepEqual(regionalPractice(restored.region!).at(-1),proof)
})

test('Off-watch calls and incorrect settings cannot resolve a path check',()=>{
  const ready = onAir(follow(start(),'Riverbend','hello','plan','Northlight'))
  for (const r of [{...ready,minute:ready.minute+12},dispatch(ready,{tune:{mode:'AM'}}),
    dispatch(ready,{tune:{squelch:10}}),dispatch(ready,{tune:{offset:-600}})]) {
    const attempt = operateVisit(r,'probe')
    assert.equal(attempt.neighbors?.limit,undefined,attempt.last?.reading.reason)
    const dock = settle(attempt,'Riverbend')
    assert.equal(settle(dock,'file'),dock)
  }
  const weak = operateVisit(dispatch(ready,{tune:{placement:'low'}}),'probe')
  assert.equal(weak.neighbors?.limit?.reason,'weak-rx')
})

test('An in-person slot cannot erase a reveal or correction before a later radio booking',async()=>{
  const g = pendingReceipt()
  const heard = operateVisit(onAir(follow(mill(complete(g.region)),'Northlight')),'ask')
  for (const help of ['guide','confirm'] as const) {
    const dock = follow(operateVisit(heard,help),'Riverbend','hello','book')
    const resumed = (await decode(await encode({...g,region:dock}))).region!
    const late = {...resumed,minute:resumed.neighbors!.booking!.at+30}
    const ridge = onAir(dispatch(settle(late,'Northlight'),'travel'))
    const asked = operateVisit(ridge,'ask')
    const booked = operateVisit(operateVisit(asked,{write:'four bags mill yard noon'}),'confirm')
    assert.equal(booked.neighbors?.firstCopy?.site,'Ridge')
    assert.equal(booked.neighbors?.firstCopy?.support,help==='guide' ? 'guided' : 'feedback')
  }
})

test('Night journeys reach open counters in the morning and the manual still guides accepted traffic',()=>{
  const active = dispatch(dispatch(onAir(start()),'monitor'),{request:'landing',op:'accept'})
  const town = settle({...active,minute:1340},'Millcross')
  assert.equal(town.minute,1440+360)
  assert.equal(dispatch(town,'manual').traffic?.landing.guided,true)
  assert.equal(dispatch(town,'call'),town)
  assert.equal(settle({...town,minute:1440+1240},'Riverbend').minute,2880+360)
})

test('Bad settlement records cannot invent visits, signed tallies, routes or readbacks',async()=>{
  const g = pendingReceipt()
  const r = mill(complete(g.region))
  const n = r.neighbors!
  for (const patch of [
    {Millcross:undefined},{tags:r.minute+1},{proposed:1},{receipt:r.minute},
    {plan:r.minute},{fallback:{minute:r.minute,site:'Ridge' as const}},
    {booking:{confirmed:r.minute,by:'radio' as const,at:2160}},
    {firstCopy:{minute:1,khz:146550,site:'Ridge' as const,support:'independent' as const}},
  ]) await assert.rejects(encode({...g,region:{...r,neighbors:{...n,...patch}}}))
})
