import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { decode, encode } from '../src/save.ts'
import assert from 'node:assert/strict'
import { startRegion, advance, regionalPractice, type Action, type Region } from '../src/region.ts'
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
  assert.equal(direct.trial!.reading!.reason, 'weak-rx')
  assert.equal(direct.direct!.reading!.reason, 'contact')
  assert.equal(direct.completedAt, null)
  const attempted = run(direct, via, 'call')
  assert.equal(attempted.last!.reading!.reason, 'offline')
  assert.equal(attempted.relay, null)
  const linked = run(attempted, 'travel', ...fix, 'call')
  assert.equal(linked.completedAt, null)
  assert.equal(linked.relay?.support, 'independent')
  const home = run(linked,'travel')
  assert.equal(home.completedAt, home.minute)
  assert.equal(home.rig.placement, 'mast')
  const again = run(home,{tune:{khz:146520,offset:0}}, 'wait', 'call')
  assert.equal(again.last!.reading!.station, 'Millcross')
  assert.equal(again.last!.reading!.reason, 'contact')
  assert.deepEqual(again.relay, home.relay)
  assert.equal(run(again,'travel','power').completedAt, home.minute)
})

test('feedback and guides are local to the task and repeated contacts preserve first evidence', () => {
  const ready = run(start(),'travel',...fix,'travel',via)
  const wrong = run(ready, {tune:{tone:0}}, 'call')
  assert.equal(wrong.last!.reading!.reason, 'tone')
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
  const original = await decode(await readFile('tests/fixtures/first-contact-v1.json','utf8'))
  assert.equal(original.step, 7)
  assert.equal(original.region, undefined)
  const expedition = run(startRegion(original.minute), 'call', {predict:'weaker'}, 'travel', {probe:2})
  const raw = await encode({...original,region:expedition})
  assert.equal(JSON.parse(raw).version, 5)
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
  await assert.rejects(decode(raw.replace('"version":5','"version":6')), /Update Break-Squelch/)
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
  assert.equal(failed.last!.reading!.reason, 'input')
  assert.equal(run(failed,via,'call').relay?.support,'feedback')
  const quiet = run(home,{tune:{khz:146520}},'wait',via,'call')
  assert.equal(quiet.last!.reading!.reason, 'quiet')
  assert.equal(run(quiet,'wait','call').relay?.support,'independent')
})

test('version 2 keeps contacts without inventing missing readings', async () => {
  const game = await decode(await readFile('tests/fixtures/regional-v2.json','utf8'))
  const r = game.region!
  assert.ok(r.direct && r.relay && r.completedAt)
  assert.doesNotMatch(regionalPractice(r).find(x => x.group === 'T3C')!.note,/dB/)
  assert.deepEqual(await decode(await encode(game)),game)
  const again = advance(r,'call')
  assert.equal(again.last?.reading?.reason,'contact')
  assert.deepEqual(again.relay,r.relay)
})

test('regional history survives different watches and propagation estimates', async () => {
  const game = await decode(await readFile('tests/fixtures/first-contact-v1.json','utf8'))
  const r = run(start(),'travel','call',...fix,via,'call','travel')
  // This archived watch ran fifteen minutes later and measured a different path.
  r.minute += 15
  r.completedAt! += 15
  for (const a of new Set([r.trial!,r.direct!,r.relay!,r.last!])) a.minute += 15
  assert.equal(assess(r.direct!.rig,'Ridge',r.direct!.minute,false).reason,'quiet')
  const previous = await decode(await encode({...game,region:r}))
  const old = previous.region!
  Object.assign(old.trial!.reading!,{obstruction:11.2,dbm:-82.7})
  const saved = (await decode(await encode(previous))).region!
  const log = regionalPractice(saved).find(x => x.group === 'T3C')!
  assert.match(log.note,/11.2 dB.*-82.7 dBm/)
  assert.equal(saved.last!.reading!.reason,'contact')
  assert.equal(advance(saved,'call').last!.reading!.reason,'quiet')
  saved.relay!.reading = {...saved.relay!.reading!, reason:'quiet'}
  await assert.rejects(encode({...game,region:saved}))
})

test('version 3 keeps the readings from the original operator log',async () => {
  const raw = await readFile('tests/fixtures/regional-v3.json','utf8')
  const game = await decode(raw)
  assert.deepEqual(JSON.parse(await encode(game)),{...JSON.parse(raw),version:5})
  assert.match(regionalPractice(game.region!).find(x => x.group === 'T3C')!.note,/22.0 dB.*-114.7 dBm/)
  await assert.rejects(decode(raw.replace('"version": 3','"version": 2')))
})

test('reachable regional checkpoints round-trip and can reach a relay contact at home', async t => {
  const game = await decode(await readFile('tests/fixtures/first-contact-v1.json','utf8'))
  const radio: Action[] = ['wait','call','guide',{predict:'stronger'},via,
    {tune:{khz:146520,offset:0}}, {tune:{khz:146550,offset:0}}, {tune:{khz:146940,offset:0}}]
  const repair: Action[] = [...trace,'power','fit',{diagnose:'Coil'},'guide']
  const lab: Action[] = ['reset-lab',{lab:0},{lab:1},{lab:'Fuse'},{lab:'power'},{lab:'fit'},{lab:'halve'}]
  const controls = {radio,repair,lab}

  // Fold repeated watches, equivalent radio settings and evidence that cannot gate progress.
  // The practice supply is independent of the field installation.
  function key(r:Region) {
    if (r.view === 'lab') return JSON.stringify(['lab',r.lab])
    const c = r.controller
    return JSON.stringify([r.site,r.view,r.minute % 30,r.rig.khz,r.rig.offset,r.rig.placement,
      c.on,c.diagnosed,c.fixed,!c.diagnosed && c.measured.slice(2),
      !!r.trial,!!r.direct,!!r.relay,!!r.completedAt])
  }

  const initial = startRegion(game.minute,game.bench)
  const states = new Map([[key(initial),initial]])
  for (const region of states.values()) {
    const restored = await decode(await encode({...game,region}))
    assert.deepEqual(restored.region,region)
    // Play out a real recovery from this exact checkpoint, including the saved controller state.
    let ridge = advance(restored.region!,region.site === 'Ridge' ? 'workbench' : 'travel')
    if (!ridge.controller.on) ridge = advance(ridge,'power')
    if (!ridge.controller.fixed) ridge = run(ridge,...fix)
    const home = run(ridge,'radio',via,'wait','call','travel')
    assert.ok(home.completedAt, key(region))
    const actions: Action[] = ['travel','radio','workbench','manual',...controls[region.view]]
    for (const action of actions) {
      const next = advance(restored.region!,action)
      const child = key(next)
      if (!states.has(child)) states.set(child,next)
    }
  }
  t.diagnostic('Checked ' + states.size + ' distinct regional states')
})
