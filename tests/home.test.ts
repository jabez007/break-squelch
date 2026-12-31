import type { Game } from '../src/game.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { firstContact, regional, afterEchoes } from './checkpoints.ts'
import { afterWatch } from './signed.ts'
import { startRegion } from '../src/region.ts'
import { dispatch } from '../src/traffic.ts'
import { dayPart, appointment, nextMorning, watchNote } from '../src/home.ts'
import { decode, encode } from '../src/save.ts'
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

test('v1 campaign records survive rest, profile edits and the v2 round trip', async () => {
  const saves:Game[] = [firstContact(),regional(),afterEchoes(),afterWatch()]
  for (const old of saves) {
    if (old.region) delete old.region.home
    const legacy = {...JSON.parse(await encode(old)),version:1}
    const g = await decode(JSON.stringify(legacy))
    assert.deepEqual(g,old)
    const r = g.region ?? startRegion(g.minute)
    const identity = {name:'Pine',reason:'Explore',experience:'New'} as const
    const region = dispatch(dispatch(r,{identity}),'rest')
    const fresh = await decode(await encode({...g,region}))
    assert.deepEqual(fresh.region?.home?.identity,identity)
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
