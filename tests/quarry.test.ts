import { handoff, status } from '../src/quarry.ts'
import { service, type BenchAction, type Job } from '../src/service.ts'
import { observations } from '../src/technician/readiness.ts'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { afterWatch } from './signed.ts'
import { afterEchoes } from './checkpoints.ts'
import { settle } from '../src/neighbors.ts'
import { dispatch } from '../src/traffic.ts'
import { decode, encode } from '../src/save.ts'
import { openJob, leaveShop, fileResult, guideJob } from '../src/toolkit/book.ts'
import type { Region } from '../src/region.ts'

const game = afterWatch()
const visit = () => settle(game.region,'Quarry')
const restore = async (region:Region) => (await decode(await encode({...game,region}))).region!

test('only a signed operator can take the Quarry road, use the bench and return', async ()=>{
  const early = afterEchoes().region
  assert.equal(settle(early,'Quarry'),early)
  const shop = visit()
  assert.equal(shop.view,'Quarry')
  assert.equal(dispatch(shop,'call'),shop)
  assert.equal(dispatch(shop,'rest'),shop)
  const lab = await restore(openJob(shop,'bank',100))
  assert.equal(lab.toolkit?.active,'bank')
  assert.equal(settle(lab,'Northlight'),lab)
  const home = settle(leaveShop(lab),'Northlight')
  const again = await restore(settle(home,'Quarry'))
  assert.ok(again.minute>shop.minute)
  assert.deepEqual(again.quarry,shop.quarry)
  assert.deepEqual(again.watch,game.region.watch)
  await assert.rejects(restore({...shop,quarry:undefined}))
  await assert.rejects(restore({...shop,site:'Ridge'}))
})

const run = (r:Region,id:Job,...steps:BenchAction[])=>steps.reduce((r,a)=>service(r,id,a).region,r)
const testLink = {mode:'mA',socket:'link'} as const
const r1 = {mode:'Ω',socket:'R1'} as const
const r2 = {mode:'Ω',socket:'R2'} as const
const bench:BenchAction[] = ['accept',{suspect:'R2'},testLink,'switch',r2,r1]
const stores = () => run(visit(),'stores',...bench,{fit:'R2'},'switch',testLink,{file:120})

test('a replacement is not a verified order, and the isolated readings and support survive a break',async()=>{
  const start = run(visit(),'stores','accept',{suspect:'R1'})
  assert.match(service(start,'stores',r1).notice,/Isolate/)
  const unsafe = run(start,'stores',r2,{fit:'R2'},'switch',{fit:'R2'})
  assert.equal(unsafe.quarry!.stores!.R2,undefined)
  assert.equal(unsafe.quarry!.stores!.fitted,undefined)
  const traced = run(await restore(unsafe),'stores','switch',testLink,'switch',r2,r1)
  assert.match(traced.quarry!.stores!.R2!,/OL/)
  const fitted = run(traced,'stores',{fit:'R2'},{file:120},testLink)
  assert.equal(fitted.quarry!.stores!.after,undefined)
  const checked = run(await restore(fitted),'stores','switch',testLink,{file:119})
  assert.equal(checked.quarry!.stores!.after,'20.00 mA')
  assert.equal(checked.quarry!.stores!.filed,undefined)
  const end = await restore(run(checked,'stores',{file:120}))
  assert.equal(end.quarry!.stores!.help,'feedback')
  assert.deepEqual(run(end,'stores','hint','switch',{file:120}),end)
  const forged = structuredClone(end)
  delete forged.quarry!.stores!.R2
  await assert.rejects(restore(forged))
})

test('Ben’s parallel case has a surviving branch and requires fresh tests',async()=>{
  const first = stores()
  assert.equal(first.quarry!.stores!.before,'0.00 mA')
  assert.equal(run(first,'ben','accept'),first)
  const later = run(first,'ben','wait')
  const trial = run(later,'ben',...bench,{fit:'R2'})
  assert.equal(trial.quarry!.ben!.before,'30.00 mA')
  assert.equal(trial.quarry!.ben!.fitted,undefined)
  const done = await restore(run(trial,'ben','hint',{fit:'R1'},'switch',testLink,{file:540}))
  assert.deepEqual(done.quarry!.stores,first.quarry!.stores)
  assert.equal(done.quarry!.ben!.after,'90.00 mA')
  const log = observations({...game,region:done}).filter(row=>row.note.startsWith('Quarry service'))
  assert.deepEqual(log.map(row=>row.support),['independent','guided'])
  assert.ok(!log[1].transfer)
  const clean = run(later,'ben',...bench,{fit:'R1'},'switch',testLink,{file:540})
  assert.ok(observations({...game,region:clean}).some(row=>row.group==='T7D' && row.transfer && row.note.startsWith('Quarry service')))
})

test('deferral, a report to Rowan, pickup and receipt are distinct and survive both roads',async()=>{
  const initial = run(visit(),'stores',...bench,'defer')
  assert.equal(handoff(initial,'collect'),initial)
  const atMill = settle(initial,'Millcross')
  assert.equal(handoff(atMill,'report'),atMill)
  const reported = await restore(handoff(settle(atMill,'hello'),'report'))
  assert.ok(reported.quarry!.reported)
  assert.equal(reported.quarry!.received,undefined)
  const done = run(settle(reported,'Quarry'),'stores','resume',{fit:'R2'},'switch',testLink,{file:120})
  assert.match(status(done),/shelf/)
  assert.equal(handoff(settle(done,'Millcross'),'deliver').quarry!.received,undefined)
  const carry = await restore(handoff(done,'collect'))
  assert.equal(handoff(carry,'collect'),carry)
  assert.match(status(carry),/pack/)
  const home = await restore(settle(carry,'Northlight'))
  const receipt = await restore(handoff(settle(home,'Millcross'),'deliver'))
  assert.ok(receipt.quarry!.received)
  assert.equal(handoff(receipt,'deliver'),receipt)
  assert.equal(receipt.neighbors!.receipt,undefined)
  const bad = structuredClone(receipt)
  delete bad.quarry!.collected
  await assert.rejects(restore(bad))
  await assert.rejects(restore({...carry,quarry:{...carry.quarry!,received:carry.minute}}))
})

test('a live deferred box is inconsistent even when the checksum matches',async()=>{
  const idle = run(visit(),'stores',...bench,'defer')
  idle.quarry!.stores!.on = true
  await assert.rejects(restore(idle))
})

test('an unfinished order retains reference help and repeating the parallel case earns no second transfer',async()=>{
  const start = run(visit(),'stores',...bench,'defer')
  const helped = await restore(guideJob(start,'T7D',10))
  assert.equal(helped.quarry!.stores!.help,'guided')
  const session = (r:Region)=>leaveShop(fileResult(openJob(r,'bank',1),2))
  const practice = (r:Region)=>session(session(r))
  const changed = (r:Region)=>run(r,'ben','wait',...bench,{fit:'R1'},'switch',testLink,{file:540})
  for (const r of [practice(changed(stores())),changed(practice(stores()))]) {
    const log = observations({...game,region:await restore(r)})
    assert.equal(log.filter(row=>row.group==='T7D' && row.transfer).length,1)
  }
})

test('every reachable measurement and repair checkpoint survives a save',async t=>{
  const attempts:BenchAction[] = ['accept','switch','hint','resume','defer',{suspect:'R1'},{suspect:'R2'},
    testLink,r1,r2,{mode:'mA',socket:'R2'},{mode:'V',socket:'R1'},{fit:'R1'},{fit:'R2'},{file:120},{file:540}]
  for (const id of ['stores','ben'] as const) {
    const first = id==='stores' ? visit() : run(stores(),'ben','wait')
    const states = new Map<string,Region>()
    function visitState(r:Region) {
      const key = JSON.stringify(r.quarry![id] ?? {},Object.keys(r.quarry![id] ?? {}).sort())
      if (!states.has(key)) states.set(key,r)
    }
    visitState(first)
    let filed = false
    for (const r of states.values()) {
      const resumed = await restore(r)
      assert.deepEqual(resumed.quarry,r.quarry)
      if (resumed.quarry![id]?.filed) filed = true
      for (const action of attempts) visitState(run(resumed,id,action))
    }
    assert.ok(filed)
    t.diagnostic('Checked '+states.size+' distinct '+id+' work orders')
  }
})

test('leaving Quarry puts either open job on the isolated tray for resumption',async()=>{
  for (const id of ['stores','ben'] as const) {
    const atBench = run(id==='ben' ? run(stores(),'ben','wait') : visit(),id,'accept',{suspect:'R2'},testLink)
    const home = await restore(settle(atBench,'Northlight'))
    assert.equal(home.quarry![id]!.on,false)
    assert.ok(home.quarry![id]!.deferred)
    const resumed = run(settle(home,'Quarry'),id,'resume')
    assert.equal(resumed.quarry![id]!.before,atBench.quarry![id]!.before)
  }
})

test('meter interlocks correct both unsafe attempts and prevent transfer on Ben’s job',async()=>{
  for (const invalid of [r1,{mode:'mA',socket:'R1'}] as const) {
    const b = run(stores(),'ben','wait','accept',{suspect:'R1'},invalid)
    const done = await restore(run(b,'ben',testLink,'switch',r1,r2,{fit:'R1'},'switch',testLink,{file:540}))
    assert.equal(done.quarry!.ben!.help,'feedback')
    assert.ok(!done.quarry!.ben!.transfer)
  }
})

test('reject a night arrival and a second first transfer after the practice bank',async()=>{
  const night = visit()
  night.quarry!.first = 1440+180
  await assert.rejects(restore(night))
  const session = (r:Region)=>leaveShop(fileResult(openJob(r,'bank',1),2))
  const earlier = session(session(stores()))
  const done = run(earlier,'ben','wait',...bench,{fit:'R1'},'switch',testLink,{file:540})
  assert.ok(!done.quarry!.ben!.transfer)
  done.quarry!.ben!.transfer = true
  await assert.rejects(restore(done))
})
