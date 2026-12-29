import { test } from 'node:test'
import assert from 'node:assert/strict'
import { startRegion, advance, result, regionalPractice, type Action, type Region } from '../src/region.ts'
import { assess } from '../src/network.ts'

const run = (region: Region, ...actions: Action[]) => actions.reduce(advance, region)
const start = () => startRegion(1190)
const trace: Action[] = [{probe:2}, {probe:3}, {diagnose:'Return'}]
const fix: Action[] = [...trace, 'power', 'fit', 'power']
const via: Action = { tune: {khz:146940, offset:-600, tone:100} }

test('an open return floats at the supply voltage and needs two measurements and isolation', () => {
  const site = run(start(), 'travel')
  const premature = run(site, {diagnose:'Return'}, 'fit')
  assert.equal(premature.controller.diagnosed, false)
  assert.equal(premature.controller.missed, true)
  const traced = run(site, ...trace, 'fit')
  assert.equal(traced.controller.fixed, false)
  const powered = run(traced, 'power', 'fit', 'power')
  assert.equal(powered.controller.fixed, true)
  assert.equal(regionalPractice(powered)[0].support, 'independent')
  assert.equal(regionalPractice(run(premature,...fix))[0].support, 'feedback')
  assert.equal(regionalPractice(run(site,'guide',...fix))[0].support, 'guided')
})

test('a real direct contact and a working repeater are separate achievements', () => {
  const direct = run(start(), 'call', {predict:'stronger'}, {tune:{antenna:'vertical',watts:5}}, 'call')
  assert.equal(result(direct.trial!).reason, 'weak-rx')
  assert.equal(result(direct.direct!).reason, 'contact')
  assert.equal(direct.completedAt, null)
  const attempted = run(direct, via, 'call')
  assert.equal(result(attempted.last!).reason, 'offline')
  assert.equal(attempted.relay, null)
  const linked = run(attempted, 'travel', ...fix, 'call')
  assert.equal(linked.completedAt, null)
  assert.equal(linked.relay?.support, 'independent')
  const home = run(linked,'travel')
  assert.equal(home.completedAt, home.minute)
  assert.equal(home.rig.placement, 'mast')
  const again = run(home,{tune:{khz:146520,offset:0}}, 'wait', 'call')
  assert.equal(result(again.last!).station, 'Millcross')
  assert.equal(result(again.last!).reason, 'contact')
  assert.deepEqual(again.relay, home.relay)
  assert.equal(run(again,'travel','power').completedAt, home.minute)
})

test('feedback and guides are local to the task and repeated contacts preserve first evidence', () => {
  const ready = run(start(),'travel',...fix,'travel',via)
  const wrong = run(ready, {tune:{tone:0}}, 'call')
  assert.equal(result(wrong.last!).reason, 'tone')
  assert.equal(wrong.relay, null)
  const success = run(wrong,via,'call','call')
  assert.equal(success.relay?.support, 'feedback')
  assert.equal(success.controller.missed, false)
  assert.equal(run(ready,'guide','call').relay?.support, 'guided')
  const repeated = run(ready,'call','guide','call')
  assert.equal(repeated.relay?.support, 'independent')
  assert.equal(assess(repeated.rig, repeated.site, repeated.minute, false).reason, 'offline')
})

test('the First Contact v1 export survives regional play, save and resume', async () => {
  const {readFile} = await import('node:fs/promises')
  const {decode, encode} = await import('../src/save.ts')
  const original = await decode(await readFile('tests/fixtures/first-contact-v1.json','utf8'))
  assert.equal(original.step, 7)
  assert.equal(original.region, undefined)
  const expedition = run(startRegion(original.minute), 'call', {predict:'weaker'}, 'travel', {probe:2})
  const raw = await encode({...original,region:expedition})
  assert.equal(JSON.parse(raw).version, 2)
  const restored = await decode(raw)
  assert.deepEqual(restored.region, expedition)
  assert.deepEqual(restored.evidence, original.evidence)
  const connected = run(restored.region!, ...fix, via, 'call', 'travel')
  assert.ok(connected.completedAt)
  const game = {...restored,region:connected}
  assert.deepEqual(await decode(await encode(game)),game)
  await assert.rejects(encode({...game, region:{...connected,relay:null}}))
  await assert.rejects(encode({...game, region:{...connected,relay:{...connected.relay!, online:false}}}))
  await assert.rejects(encode({...game, region:{...connected,rig:{...connected.rig,khz:200000}}}))
  await assert.rejects(decode(raw.replace('"version":2','"version":3')), /Update Break-Squelch/)
})

test('reading the regional manual from another panel counts as guidance, even after returning', () => {
  const helped = run(start(), 'travel','manual', ...fix, 'travel', via, 'call')
  assert.equal(helped.relay?.support, 'guided')
  assert.equal(regionalPractice(helped)[0].support, 'guided')
  const completed = run(start(), 'travel',...fix, 'travel',via,'call')
  assert.deepEqual(regionalPractice(advance(completed,'manual')), regionalPractice(completed))
})

test('calling on the input counts as a failed repeater attempt, and a silent window does not', () => {
  const home = run(start(), 'travel', ...fix, 'travel')
  const failed = run(home,{tune:{khz:146340}},'call')
  assert.equal(result(failed.last!).reason, 'input')
  assert.equal(run(failed,via,'call').relay?.support,'feedback')
  const quiet = run(home,{tune:{khz:146520}},'wait',via,'call')
  assert.equal(result(quiet.last!).reason, 'quiet')
  assert.equal(run(quiet,'wait','call').relay?.support,'independent')
})
