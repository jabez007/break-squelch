import { demonstrations } from '../src/trafficPractice.ts'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { regional } from './checkpoints.ts'
import { dispatch, board, phase, type Operation } from '../src/traffic.ts'
import { encode, decode } from '../src/save.ts'
import { readbackMatches, project, signals } from '../src/reception.ts'
import { type Region } from '../src/region.ts'

const run = (r:Region,...ops:Operation[]) => ops.reduce(dispatch,r)
const note = (op:'accept'|'receive'|'clarify'|'record'|'send'|'ack'|'reveal') => ({request:'gate' as const,op})
const draft = {request:'gate',op:'write',text:'Meet at gate B at 12 noon'} as const
const first = (r:Region) => run(r,note('accept'),note('receive'))
const copy = (r:Region) => board(r).gate.messages[0]

test('a clipped call stays clipped on replay, retune, import and a lucky guess',async () => {
  const g = regional()
  const r = first(g.region)
  const m = copy(r)
  const partial = project('gate',m.rx)
  assert.equal(m.content,'MEET AT GATE [unclear] AT NOON')
  assert.ok(!JSON.stringify(partial).includes('BRAVO'))
  assert.equal(partial[1].clip,undefined)
  assert.deepEqual(partial.flatMap(p=>p.clip ?? []),['gate-faded'])
  assert.deepEqual(copy(first(g.region)),m)
  const off = run(r,{tune:{offset:0}},note('clarify'),draft,note('record'))
  assert.equal(copy(off).copy,undefined)
  const resumed = (await decode(await encode({...g,region:off}))).region!
  assert.deepEqual(project('gate',copy(resumed).rx),partial)
  const live = run(resumed,{tune:{offset:-600}},note('clarify'))
  assert.deepEqual(project('gate',copy(live).rx,true),partial)
  assert.equal(project('gate',copy(live).rx)[1].text,'BRAVO')
  assert.deepEqual(project('gate',copy(live).rx).flatMap(p=>p.clip ?? []),['gate-clear'])
  const checked = run(live,note('record'))
  assert.equal(copy(checked).copy?.support,'feedback')
  assert.equal(demonstrations('gate',copy(checked)).find(e=>e.note.includes('phonetic'))?.group,'T2C')
  const sent = run(checked,{tune:{khz:146520,offset:0}},'wait',note('send'))
  assert.equal(phase(board(sent).gate),'sent')
  const done = run(sent,note('ack'))
  assert.equal(phase(board(done).gate),'complete')
  assert.deepEqual(run(done,note('ack')),done)
  assert.equal(board(done).seeds.accepted,undefined)
  assert.deepEqual((await decode(await encode({...g,region:done}))).region,done)
})

test('fringe simplex needs a live repeat or explicit guidance, never a relay for landing',async () => {
  const g = regional()
  const task = (op:'accept'|'receive'|'clarify'|'record'|'reveal') => ({request:'landing' as const,op})
  const r = run(g.region,'monitor',task('accept'),{tune:{khz:146550,offset:0}},task('receive'))
  const msg = (s:Region) => board(s).landing.messages[0]
  assert.match(msg(r).content,/unclear/)
  const attempt = run(r,{tune:{khz:146940,offset:-600}},task('clarify'))
  assert.deepEqual(msg(attempt),msg(r))
  const strong = run(r,{tune:{antenna:'beam'}},task('clarify'))
  assert.equal(msg(strong).content,signals.landing.parts.join(' '))
  const guided = run(r,task('reveal'),{request:'landing',op:'write',text:msg(strong).content},task('record'))
  assert.equal(msg(guided).copy?.support,'guided')
  const forged = structuredClone(guided)
  msg(forged).rx = msg(r).rx
  await assert.rejects(encode({...g,region:forged}))
})

test('readbacks keep the useful information, including direction and quantities',() => {
  const expected = 'OFFER SIX SEED BAGS AT LANDING'
  assert.ok(readbackMatches(expected,'Offer 6 seed bags at the landing.'))
  assert.ok(readbackMatches(expected,'6 seed bags, landing'))
  for (const bad of ['offer 6 seed bags?', 'offer sixty seed bags at landing','offer 6 seed bags at landing?', 'offer 6.5 seed bags at landing','offer -6 seed bags at landing']) {
    assert.equal(readbackMatches(expected,bad),false)
  }
  for (const [id,copy] of [
    ['gate','Gate Bravo at noon'],['gate','gate B noon'],['gate','Meet at gate B noon'],
    ['seeds','Six seed bags at landing'],['beans','4 bean sacks landing'],
    ['landing','East steps after dawn'],['west','West steps before dusk'],
    ['watch','Hold carts north landing'],
  ] as const) assert.ok(readbackMatches(signals[id].parts.join(' '),copy),copy)
  for (const bad of ['wait at gate B noon','gate B at dusk','gate Delta noon','gate B','gate B not at noon','gate B noon?'])
    assert.equal(readbackMatches(signals.gate.parts.join(' '),bad),false,bad)
  assert.equal(readbackMatches(signals.west.parts.join(' '),'West steps after dusk'),false)
  assert.equal(readbackMatches('SEND FOUR KEEP TWO FOR MILL','send 2 keep 4 for mill'),false)
})

test('a saved clear Alpha 1 copy needs no new evidence or bridge',async () => {
  const g = regional()
  const task = (op:'accept'|'receive'|'record') => ({request:'seeds' as const,op})
  const r = run(g.region,{tune:{khz:146520,offset:0}},'wait',task('accept'),task('receive'),
    {request:'seeds',op:'write',text:'OFFER SIX SEED BAGS AT LANDING'},task('record'))
  delete r.traffic!.gate
  delete r.traffic!.seeds.messages[0].rx
  const resumed = (await decode(await encode({...g,region:r}))).region!
  assert.deepEqual(resumed,r)
  assert.equal(phase(board(resumed).seeds),'recorded')
  assert.equal(phase(board(resumed).gate),'available')
})
