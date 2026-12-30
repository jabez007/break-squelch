import assert from 'node:assert/strict'
import { pendingReceipt } from './checkpoints.ts'
import { test } from 'node:test'
import { decode, encode, maxBytes } from '../src/save.ts'
import { dispatch, type Operation } from '../src/traffic.ts'
import { journey, type Step } from '../src/echoes.ts'
import type { Region } from '../src/region.ts'

const complete = (r:Region) => ([
  {request:'seeds',op:'ack'},{request:'seeds',op:'write',text:'SEND FOUR KEEP TWO FOR MILL'},
  {request:'seeds',op:'record'},{tune:{khz:146520,offset:0}},'wait',
  {request:'seeds',op:'send'},{request:'seeds',op:'ack'},
] as Operation[]).reduce(dispatch,r)
const run = (r:Region,...steps:Step[]) => steps.reduce(journey,r)
const field:Step[] = ['visit','ledger','kit','measure','battery','measure',{baud:1200},'decode']
const finish:Step[] = ['file','copy',
  {claim:'storm',links:['copy.e07','clue.e09']},{claim:'recovery',links:['clue.e08','clue.e06']},
  'next',{khz:436510},'listen','next','next','next','next','next','next',{khz:436490},'listen','return']

test('a player finishes traffic then recovers and compares records across interruptions',async () => {
  const g = pendingReceipt()
  assert.equal(journey(g.region!,'open'),g.region)
  let r = complete(g.region!)
  for (const step of ['open','log',...field,...finish] as const) {
    const next = journey(r,step)
    const raw = await encode({...g,region:next})
    assert.ok(new TextEncoder().encode(raw).length <= maxBytes)
    const loaded = await decode(raw)
    assert.deepEqual(loaded.evidence,g.evidence)
    assert.deepEqual(loaded.region,next)
    r = loaded.region!
  }
  assert.ok(r.echo!.completedAt)
  assert.equal(r.echo!.records.length,5)
  assert.equal(r.echo!.conclusions.length,2)
  assert.equal(r.echo!.skills.packet.success?.support,'independent')
  assert.equal(r.echo!.skills.depart.success?.support,'independent')
  assert.equal(r.echo!.view,'closed')
  assert.equal(dispatch(r,'workbench').view,'lab')
  const again = run(r,'open','visit','return')
  assert.deepEqual(again.echo!.records,r.echo!.records)
  assert.equal(again.echo!.completedAt,r.echo!.completedAt)
})

test('missing equipment, wrong classification, duplicate sources and missed passes are recoverable',async () => {
  const g = pendingReceipt()
  const start = run(complete(g.region!),'open','visit','decode','file')
  assert.equal(start.echo!.records.length,0)
  const retry = run(start,'kit','decode',{baud:1200},'decode','measure','remote','measure','decode','live','copy')
  assert.equal(retry.echo!.skills.packet.success?.support,'feedback')
  assert.ok(!retry.echo!.records.some(a => a.id === 'clue.e08'))
  const linked = run(retry,'file',{claim:'storm',links:['clue.e07','copy.e07']})
  assert.match(linked.echo!.notice,/same source/)
  assert.equal(linked.echo!.conclusions.length,0)
  const missed = run(linked,...Array<Step>(8).fill('next'),'listen','reset','next',{help:'approach'},{khz:436510},'listen')
  assert.equal(missed.echo!.skills.approach.success?.support,'guided')
  assert.equal(missed.echo!.skills.depart.guided,false)
  assert.equal(missed.echo!.skills.interference.success?.support,'independent')
  assert.ok(!run(missed,'return').echo!.completedAt)
  assert.equal(dispatch(missed,'travel'),missed)
  assert.deepEqual((await decode(await encode({...g,region:missed}))).region,missed)
})

test('old readings are snapshots and an import cannot invent independent sources or completion',async () => {
  const g = pendingReceipt()
  const region = run(complete(g.region!),'open','log',...field,...finish)
  const e = region.echo!
  const original = e.records[0]
  original.text = 'Earlier journal wording'
  e.skills.packet.success!.note = 'Earlier reading'
  assert.deepEqual((await decode(await encode({...g,region}))).region,region)
  e.conclusions[0].links = ['clue.e07','copy.e07']
  await assert.rejects(encode({...g,region}))
  e.conclusions = []
  await assert.rejects(encode({...g,region}))
})

test('the Northlight check needs fresh measurements and a different noise remedy',async () => {
  const g = pendingReceipt()
  const finished = run(complete(g.region!),'open','log',...field,...finish,'open')
  const baseline = run(finished,{home:'measure'})
  const battery = run(baseline,{home:'battery'},{home:'measure'},{home:'decode'})
  assert.match(battery.echo!.notice,/rejected/)
  assert.equal(battery.echo!.home!.record.success,undefined)
  const remote = run(battery,{home:'remote'},{home:'measure'},{home:'decode'})
  assert.equal(remote.echo!.home!.record.success?.support,'feedback')
  const lamp = run(baseline,{home:'lamp'},{home:'measure'},{home:'decode'})
  assert.equal(lamp.echo!.home!.record.success?.support,'independent')
  assert.deepEqual(lamp.echo!.conclusions,finished.echo!.conclusions)
  assert.deepEqual(lamp.echo!.skills,finished.echo!.skills)
  assert.deepEqual((await decode(await encode({...g,region:lamp}))).region,lamp)
})

test('Northlight requires one isolated change before awarding credit', () => {
  const start = run(complete(pendingReceipt().region!),'open','log',...field,...finish,'open',{home:'measure'})
  const mixed = run(start,{home:'lamp'},{home:'remote'},{home:'measure'},{home:'decode'})
  assert.equal(mixed.echo!.home!.record.success,undefined)
  assert.match(mixed.echo!.notice,/Two settings/)
  const retry = run(mixed,{home:'remote'},{home:'measure'},{home:'decode'})
  assert.equal(retry.echo!.home!.record.success?.support,'feedback')
  assert.match(retry.echo!.home!.record.success!.note,/work light off/)
  const changedSupply = run(start,{home:'battery'},{home:'remote'},{home:'measure'},{home:'decode'})
  assert.equal(changedSupply.echo!.home!.record.success,undefined)
})

test('two simultaneous changes cannot isolate the cause and a retry keeps its support level',async () => {
  const g = pendingReceipt()
  const start = run(complete(g.region!),'open','visit','kit','measure','remote','battery','measure')
  assert.match(start.echo!.notice,/Two settings/)
  assert.equal(start.echo!.skills.interference.success,undefined)
  const fixed = run(start,'remote','measure')
  assert.equal(fixed.echo!.skills.interference.success?.support,'feedback')
  const again = run(fixed,{help:'interference'},'measure')
  assert.deepEqual(again.echo!.skills.interference.success,fixed.echo!.skills.interference.success)
})

test('practice traffic keeps the first receipt and cannot reset Bellweather',async () => {
  const g = pendingReceipt()
  const r = run(complete(g.region!),'open','log',...field,...finish)
  const practice = dispatch(dispatch(r,'wait'),{request:'seeds',op:'repeat'})
  assert.equal(practice.traffic!.seeds.round,2)
  const reopened = journey(practice,'open')
  assert.equal(reopened.echo!.view,'shack')
  assert.deepEqual(reopened.echo!.conclusions,r.echo!.conclusions)
  assert.deepEqual((await decode(await encode({...g,region:reopened}))).region,reopened)
})
