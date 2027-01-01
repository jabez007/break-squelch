import { test } from 'node:test'
import assert from 'node:assert/strict'
import { afterWatch } from './signed.ts'
import { afterEchoes } from './checkpoints.ts'
import { dispatch } from '../src/traffic.ts'
import { finishRound, closingIssue, keepsakes, type RoundAction } from '../src/closing.ts'
import { observations } from '../src/technician/readiness.ts'
import { settle, type VisitAction } from '../src/neighbors.ts'
import { decode, encode } from '../src/save.ts'
import type { Region } from '../src/region.ts'
import { openShop } from '../src/toolkit/book.ts'

const game = afterWatch()
const home = game.region
const run = (r:Region,...actions:RoundAction[])=>actions.reduce(finishRound,r)
const save = async (region:Region)=>(await decode(await encode({...game,region}))).region!
const via = {tune:{khz:146940,offset:-600,tone:100}} as const
test('a watch is necessary, optional visits are not. An interrupted round preserves the first signature',async()=>{
  const early = afterEchoes().region
  assert.equal(run(early,'operate'),early)
  const start = run(home,'operate')
  assert.equal(run(start,'copy'),start)
  assert.equal(run(start,'tea'),start)
  const later = await save(dispatch(start,'rest'))
  const relay = run(dispatch(later,via),'next')
  assert.match(closingIssue(relay),/simplex only/)
  assert.equal(run(relay,'copy'),relay)
  const regular = run(relay,'next','yield')
  for (const tune of [{mode:'AM'},{squelch:10},{offset:0},{tone:0}] as const) {
    const bad = dispatch(regular,{tune})
    assert.ok(closingIssue(bad))
    assert.equal(run(bad,'copy'),bad)
  }
  const live = await save(run(regular,'copy'))
  assert.equal(live.last?.reading.reason,'contact')
  assert.ok(live.closing?.exchange)
  const end = await save(run(live,'tea'))
  assert.equal(run(end,'listen','copy','tomorrow'),end)
  assert.equal(end.closing?.answer,'tea')
  assert.deepEqual(end.watch,home.watch)
  assert.equal(openShop(end).toolkit?.active,'shop')
  assert.equal(settle(end,'Quarry').view,'Quarry')
  assert.equal(run(settle(start,'Quarry'),'next').minute,settle(start,'Quarry').minute)
  const bad = structuredClone(end)
  bad.closing!.exchange!.rig.mode = 'AM'
  await assert.rejects(save(bad))
  await assert.rejects(save({...end,closing:{role:'operate',answer:'tea'}}))
})

test('listening follows the landing watch without transmitting or adding learning evidence',async()=>{
  const start = run(home,'listen','next')
  assert.match(closingIssue(dispatch(start,via)),/landing crew/i)
  const silent = dispatch(start,{tune:{antenna:'whip',placement:'low',squelch:10}})
  assert.equal(run(silent,'copy'),silent)
  const read = run(start,'copy')
  const end = await save(run(read,'stay'))
  assert.equal(end.closing?.answer,'stay')
  assert.deepEqual(end.last,home.last)
  assert.deepEqual(observations({...game,region:end}),observations(game))
  assert.doesNotMatch(keepsakes(end).join(' '),/signed for four|method|Quarry|Imani/)
  assert.equal(run(dispatch(end,'rest'),'next').closing,end.closing)
  await assert.rejects(save({...end,closing:{...end.closing!,exchange:{...read.closing!.exchange!,minute:home.minute}}}))
})

test('the station tells only the part of the cart story each person knows',async()=>{
  const trip = (r:Region,...actions:VisitAction[])=>actions.reduce(settle,r)
  const dock = trip(home,'Millcross','hello','tally','tags','propose','Riverbend','hello','book',
    'Millcross','wait-cart','load','Riverbend')
  assert.match(keepsakes(dock).join(' '),/blank/)
  const tally = await save(settle(dock,'receipt'))
  assert.match(keepsakes(tally).join(' '),/Rowan still needs word/)
  const sent = await save(trip(tally,'Millcross','show-tally','Northlight'))
  assert.match(keepsakes(sent).join(' '),/They know all four arrived/)
  assert.doesNotMatch(keepsakes(sent).join(' '),/planting|tested direct/)
})

test('a scheduled round is no promise after leaving the shack or changing the station',async()=>{
  const ready = run(home,'operate','next')
  const expired = settle(settle(ready,'Quarry'),'Northlight')
  assert.match(closingIssue(expired),/off watch/)
  const retry = run(await save(expired),'next','yield')
  const weak = dispatch(retry,{tune:{antenna:'whip',placement:'low',watts:1}})
  assert.ok(closingIssue(weak))
  assert.equal(run(weak,'copy'),weak)
  const live = run(retry,'copy')
  assert.equal(live.last?.minute,live.minute)
  const carried = await save(dispatch(live,{tune:{mode:'AM'}}))
  assert.equal(carried.closing?.exchange?.rig.mode,'FM')
  assert.equal(run(carried,'tomorrow').closing?.answer,'tomorrow')
})

test('the landing report occupies minute zero on both paths, but can be heard',async()=>{
  for (const r of [home,dispatch(home,via)]) {
    const first = run(r,'operate','next')
    assert.equal(first.minute%30,0)
    assert.match(closingIssue(first),/landing report/i)
    assert.equal(run(first,'copy'),first)
    const clear = run(first,'yield')
    assert.equal(clear.minute,first.minute+1)
    assert.equal(run(clear,'yield'),clear)
    const checked = await save(run(clear,'copy'))
    assert.equal(checked.last?.minute,clear.minute)
    checked.closing!.exchange!.minute--
    await assert.rejects(save(checked))
  }
  assert.ok(run(home,'listen','next','copy').closing?.exchange)
})

test('saved relay conditions must be possible, including a later trip to change power',async()=>{
  const heard = run(home,'listen','next','copy')
  const changed = structuredClone(heard)
  changed.closing!.exchange!.online = false
  await assert.rejects(save(changed))
  const trip = dispatch(dispatch(heard,'travel'),'power')
  assert.equal(trip.controller.on,false)
  await save(trip)
  await save(dispatch(trip,'travel'))
})
