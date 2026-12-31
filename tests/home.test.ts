import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { firstContact, regional } from './checkpoints.ts'
import { afterWatch } from './signed.ts'
import { startRegion } from '../src/region.ts'
import { dispatch } from '../src/traffic.ts'
import { dayPart, appointment, nextMorning, reviewLog, watchNote } from '../src/home.ts'
import { decode, encode } from '../src/save.ts'
import { millRequest, morningReply, stationNote } from '../src/mornings.ts'
import { standWatch } from '../src/watch.ts'
import { dueAt } from '../src/watchRecord.ts'

test('morning windows roll forward without spending a real day or inventing a call', () => {
  const r = startRegion(firstContact().minute)
  assert.deepEqual([360,720,1080,1260].map(dayPart),['Morning','Afternoon','Evening','Night'])
  const morning = dispatch(r,'rest')
  assert.equal(morning.minute,1440+440)
  assert.equal(nextMorning(1445),morning.minute)
  assert.equal(appointment(morning).ready,true)
  assert.equal(dispatch(morning,'call').home?.checkIn,undefined)
  const tuned = dispatch(morning,{tune:{khz:146520}})
  const wrong = dispatch(tuned,{tune:{offset:600}})
  assert.equal(dispatch(wrong,'call').home?.checkIn,undefined)
  const later = dispatch(tuned,'postpone')
  assert.equal(dispatch(later,'call').home?.checkIn,undefined)
  assert.deepEqual(dispatch(later,'postpone'),later)
  assert.equal(appointment(dispatch(later,'keep')).ready,true)
  assert.equal(appointment(later).at,tuned.minute+1440)
  const missed = {...tuned,minute:tuned.minute+11}
  assert.equal(appointment(missed).ready,false)
  const booked = dispatch(missed,'join')
  assert.equal(booked.minute,tuned.minute+30)
  const answered = dispatch(booked,'call')
  assert.equal(answered.home?.checkIn,booked.minute)
  assert.equal(appointment(answered).ready,false)
  assert.deepEqual(dispatch(answered,'call'),answered)
  assert.equal(dispatch(dispatch(answered,'travel'),'rest').site,'Ridge')
  assert.equal(dispatch(dispatch(answered,'travel'),'rest').minute,answered.minute+30)
})

test('v1 through v3 records survive rest, profile edits and the v4 round trip', async () => {
  // Exports from 0b2a279 (v1), dad8be4 (v2) and 8ccbb97 (v3).
  for (const scenario of ['alpha-2/receipt','alpha-2/watch','alpha-3/reviewed','alpha-3/standing-watch']) {
    const raw = await readFile(new URL('./fixtures/'+scenario+'.json',import.meta.url),'utf8')
    const old = JSON.parse(raw).game
    const g = await decode(raw)
    assert.deepEqual(g,old)
    const r = g.region ?? startRegion(g.minute)
    const identity = {name:'Pine',reason:'Explore',experience:'New'} as const
    const region = dispatch(dispatch(r,{identity}),'rest')
    const fresh = await decode(await encode({...g,region}))
    assert.deepEqual(fresh.region?.home?.identity,identity)
    assert.equal(fresh.region?.home?.reviewed,r.home?.reviewed)
    assert.deepEqual(fresh.evidence,old.evidence)
    assert.deepEqual(fresh.region?.echo,r.echo)
    assert.deepEqual(fresh.region?.watch,r.watch)
    if (r.watch) assert.equal(dueAt(fresh.region!.watch!),dueAt(r.watch))
    await assert.rejects(encode({...g,region:{...region,home:{checkIn:region.minute+1}}}))
  }
})

test('the depot is a round trip and the original signed shift still supplies the morning receipt',async()=>{
  const game = afterWatch()
  const r = game.region
  const depot = dispatch(r,'depot')
  assert.equal(depot.minute,r.minute+25)
  const away = (await decode(await encode({...game,region:depot}))).region!
  assert.equal(dispatch(away,'call'),away)
  const back = dispatch(away,'shack')
  assert.equal(back.minute,r.minute+50)
  assert.deepEqual(back.traffic,r.traffic)
  assert.deepEqual(back.watch,r.watch)
  assert.match(watchNote(dispatch(back,'rest')),/Millcross receipt/)
})

test('traffic readback does not silently spend the morning check-in',()=>{
  const r = regional().region
  const morning = dispatch(dispatch(dispatch(r,'rest'),'radio'),{tune:{khz:146520,offset:0}})
  const ticket = {request:'seeds'} as const
  const ready = dispatch(dispatch(morning,{...ticket,op:'accept'}),{...ticket,op:'receive'})
  const checked = dispatch(dispatch(ready,{...ticket,op:'write',text:'OFFER SIX SEED BAGS AT LANDING'}),{...ticket,op:'record'})
  assert.ok(checked.traffic?.seeds.messages[0].copy)
  assert.equal(checked.home?.checkIn,undefined)
  assert.equal(dispatch(checked,'call').home?.checkIn,morning.minute)
})

test('reading repeater help at Larch guides both tasks without enabling the rig', async()=>{
  const g = firstContact()
  const depot = dispatch(startRegion(g.minute),'depot')
  const region = dispatch(depot,'manual')
  assert.equal(region.guided,true)
  assert.equal(region.controller.guided,true)
  assert.equal(region.view,'depot')
  assert.equal(region.minute,depot.minute)
  assert.equal(dispatch(region,'call'),region)
  assert.deepEqual((await decode(await encode({...g,region}))).region,region)
})

test('a late first review waits for the operator and stays acknowledged across a drill',async()=>{
  const game = afterWatch()
  const before = game.region.watch
  assert.equal(reviewLog(game.region,true).home?.reviewed,undefined)
  const late = {...game.region,minute:game.region.minute+6*1440}
  assert.match(watchNote(late),/The Morning After/)
  assert.equal(reviewLog(late,false),late)
  const reviewed = reviewLog(late,true)
  assert.equal(reviewLog(reviewed,true),reviewed)
  const resumed = (await decode(await encode({...game,region:reviewed}))).region!
  assert.doesNotMatch(watchNote(resumed),/The Morning After/)
  assert.deepEqual(resumed.watch,before)
  const drill = standWatch(standWatch(resumed,'start',2),'drill',2)
  assert.doesNotMatch(watchNote(drill),/The Morning After/)
  assert.deepEqual(drill.watch?.first,before?.current.events)
})

test('both operators remember a direct contact and a repair even before the first relay call',()=>{
  const r = startRegion(firstContact().minute)
  const beam = dispatch(r,{tune:{placement:'mast',antenna:'beam',watts:5}})
  const direct = dispatch(beam,'call')
  assert.ok(direct.direct)
  assert.match(morningReply(direct),/You reached Riverbend/)
  const fixed = regional().region.controller
  for (const state of [r,direct]) {
    const repaired = dispatch({...state,controller:fixed},'rest')
    assert.match(morningReply(repaired),/repaired relay|since the repair/)
    assert.match(stationNote(repaired),/through Alder/)
    assert.doesNotMatch(stationNote(repaired),/Take the meter/)
  }
})

test('a mill floor check waits for a real contact and later rounds remember yesterday',()=>{
  const r = afterWatch().region
  const morning = dispatch(reviewLog(dispatch(r,'rest'),true),'rest')
  const check = dispatch(morning,'rest')
  assert.equal(millRequest(check),true)
  const wrong = dispatch(check,'call')
  assert.equal(millRequest(wrong),true)
  const tuned = dispatch(check,{tune:{khz:146520,offset:0}})
  assert.match(morningReply(tuned),/mill floor/)
  const answered = dispatch(tuned,'call')
  assert.equal(millRequest(answered),false)
  assert.match(morningReply(dispatch(answered,'rest')),/Good to hear you again this morning/)
})

test('Rowan can still talk about the pencil between mill checks',()=>{
  let r = reviewLog(dispatch(afterWatch().region,'rest'),true)
  const replies = []
  for (let day=0;day<9;day++) {
    const tuned = dispatch(r,{tune:{khz:146520,offset:0}})
    replies.push(morningReply(tuned))
    r = dispatch(dispatch(tuned,'call'),'rest')
  }
  assert.equal(replies.filter(reply=>reply.includes('mill floor')).length,3)
  assert.ok(replies.some(reply=>reply.includes('pencil')))
  assert.ok(replies.every(reply=>!reply.includes('Two mornings running')))
  assert.ok(replies.every(reply=>!reply.includes('again') || !reply.includes('first voice')))
  assert.ok(replies.filter(reply=>reply.includes('Good to hear you again')).length<=2)
})

test('Ev remembers an open controller return before a spare has been fitted',()=>{
  let r = dispatch(startRegion(firstContact().minute),'travel')
  r = dispatch(dispatch(dispatch(r,{probe:2}),{probe:3}),{diagnose:'Return'})
  assert.ok(r.controller.diagnosed && !r.controller.fixed)
  const home = dispatch(dispatch(r,'travel'),'rest')
  assert.match(stationNote(home),/open return/)
  assert.match(morningReply(home),/open return/)
  const isolated = dispatch(dispatch(dispatch(r,'power'),'travel'),'rest')
  assert.doesNotMatch(morningReply(isolated),/Switch off the supply/)
})

test('a direct call from the ridge does not establish a path over it from home',()=>{
  const ridge = dispatch(startRegion(firstContact().minute),'travel')
  const call = dispatch(dispatch(dispatch(ridge,'radio'),'wait'),'call')
  assert.equal(call.direct?.site,'Ridge')
  const home = dispatch(dispatch(call,'travel'),'rest')
  assert.match(stationNote(home),/from Alder/)
  assert.match(morningReply(home),/from Alder/)
  assert.doesNotMatch(morningReply(home),/over the ridge direct/)

  const beam = dispatch(home,{tune:{placement:'mast',antenna:'beam',watts:5}})
  const linked = dispatch(dispatch(beam,'wait'),'call')
  assert.equal(linked.last?.reading.reason,'contact')
  assert.equal(linked.last?.site,'Northlight')
  assert.deepEqual(linked.direct,call.direct)
  const next = dispatch(dispatch(linked,{tune:{khz:146520}}),'rest')
  assert.doesNotMatch(morningReply(next),/Can you reach them from Northlight/)
})
