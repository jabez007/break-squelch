import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame, play, type Game, type Command } from '../src/game.ts'
import { practice } from '../src/learning.ts'

const fix: Command[] = ['start', {bench: 0}, {bench: 1}, {bench:'Fuse'}, {bench:'power'}, {bench:'fit'}, {bench:'power'}, 'continue']
const discover: Command[] = [{khz:146520}, 'listen', 'log']
const salvage: Command[] = ['pack','travel','test', {bench:1}, {bench:2}, {bench:'Lead'}, {bench:'power'}, {bench:'fit'}, {bench:'power'}, 'continue','take','return']
const reply: Command[] = ['connect', 'wait', {khz:146520}, 'listen', 'identify', 'report']
export const route = [...fix, ...discover, ...salvage, ...reply]
const run = (...commands: Command[]) => commands.reduce(play, newGame())

test('one continuous route earns an independent field diagnosis and a contact', () => {
  const g = run(...route)
  assert.equal(g.step, 7)
  assert.equal(g.field.assisted, false)
  assert.ok(g.field.fixed)
  assert.equal(g.radio.khz, 146520)
  assert.equal(run(...route, 'report').step, 7)
})

test('no shortcut through diagnosis, reception, salvage or the exchange', () => {
  assert.equal(run('start','continue',...discover).step, 1)
  assert.equal(run(...fix, {khz:146520},'log').step, 4)
  assert.equal(run(...fix, ...discover, 'travel','take','return',...reply).step, 5)
  const home = [...fix, ...discover, ...salvage]
  assert.equal(run(...home, 'identify','report').step, 6)
  assert.equal(run(...home, ...reply.slice(0,-1), 'AM', 'FM','report').step, 6)
  assert.equal(run(...home, 'connect',{khz:146520},'identify','report').step, 6)
})

test('an abandoned trip and a wrong call can both be retried', () => {
  const g = run(...fix, ...discover,'pack','travel','return',...salvage,
    ...reply.slice(0,-2), 'anonymous', 'identify', 'report')
  assert.equal(g.step, 7)
  assert.ok(g.coached)
})

test('every checkpoint imports and continues through the same contact', async () => {
  const { encode, decode } = await import('../src/save.ts')
  let game = newGame()
  for (const command of route) {
    const copy = await decode(await encode(game))
    assert.deepEqual(copy, game)
    game = play(copy, command)
  }
  const save = await encode(game)
  assert.equal((await decode(save)).step, 7)
  await assert.rejects(decode(save.replace('146520', '146525')))
  await assert.rejects(decode(save.replace('"version":3', '"version":4')), /Update Break-Squelch/)
  await assert.rejects(decode('[]'))
  await assert.rejects(encode({...game, connected:false}))
  await assert.rejects(encode({...game, radio:{...game.radio, khz:0}}))
})

test('a first try can be guided at Northlight or independent at Larch Depot', () => {
  assert.deepEqual(practice(newGame()), [])
  const log = practice(run(...route))
  assert.deepEqual(log.map(item => [item.group, item.success]), [
    ['T5A', { support: 'guided', firstAttempt: true }],
    ['T4A', { support: 'guided' }],
    ['T4B', { support: 'guided' }],
    ['T7D', { support: 'independent', firstAttempt: true }],
    ['T2A', { support: 'guided', firstAttempt: true }],
  ])
})

test('hints and the field manual give guidance without consuming an attempt', async () => {
  const { encode, decode } = await import('../src/save.ts')
  for (const help of [{bench:'hint'}, 'manual'] as const) {
    const before = run(...fix, ...discover, ...salvage.slice(0,3), help)
    const saved = await decode(await encode(before))
    const log = practice(salvage.slice(3).reduce(play, saved))
    assert.deepEqual(log.at(-1)?.success, { support: 'guided', firstAttempt: true })
  }
})

test('corrections are guided retries, and help stays local to each task', async () => {
  const { encode, decode } = await import('../src/save.ts')
  const home = run('start', {bench:'Fuse'}, ...fix.slice(1), ...discover, ...salvage)
  const log = practice(run(...fix, ...discover, ...salvage.slice(0,3),
    {bench:0}, {bench:1}, {bench:'Fuse'}, {bench:'hint'}, ...salvage.slice(3)))
  const retry = { support: 'guided', firstAttempt: false }
  assert.deepEqual(log.at(-1)?.success, retry)
  const contact = [...reply.slice(0,-2), 'anonymous', 'identify', 'report'] as const
  const restored = practice(await decode(await encode(contact.reduce<Game>(play, home))))
  assert.deepEqual(restored[0].success, retry)
  assert.deepEqual(restored.find(item => item.group === 'T7D')?.success, { support: 'independent', firstAttempt: true })
  assert.deepEqual(restored.at(-1)?.success, retry)
})

test('an incorrect prediction stays in the record without earning a success', () => {
  const wrong = practice(run(...fix.slice(0,-1), {bench:'double'})).at(-1)!
  assert.match(wrong.note, /halved/)
  assert.equal(wrong.success, undefined)
  const right = practice(run(...fix.slice(0,-1), {bench:'halve'})).at(-1)!
  assert.deepEqual(right.success, { support: 'guided', firstAttempt: true })
})

test('older assisted saves do not claim a first attempt or a retry', async () => {
  const { encode, decode } = await import('../src/save.ts')
  const old = run(...route)
  old.field.assisted = true
  const restored = await decode(await encode(old))
  assert.deepEqual(practice(restored).find(item => item.group === 'T7D')?.success, { support: 'guided' })
})

test('the receiver log, two-way contact and testimony are separate discoveries', async () => {
  const { encode, decode } = await import('../src/save.ts')
  const heard = run(...fix, ...discover, 'ask-rowan')
  assert.deepEqual(heard.evidence.map(e => e.id), ['clue.e02', 'observation.millcross.first-reception'])
  assert.match(heard.evidence[1].text, /Millcross/)
  assert.doesNotMatch(heard.evidence[1].text, /dispatch|battery/i)
  const contact = run(...route)
  assert.equal(contact.evidence.at(-1)?.id, 'clue.e03')
  assert.match(contact.evidence.at(-1)!.text, /Riverbend/)
  const account = play(contact, 'ask-rowan')
  assert.equal(account.evidence.at(-1)?.id, 'clue.e01')
  assert.match(account.evidence.at(-1)!.text, /dispatch/)
  assert.deepEqual(play(account, 'ask-rowan'), account)
  assert.deepEqual(account.evidence.slice(0,2), heard.evidence)
  const original = structuredClone(account)
  original.evidence[1].text = 'Earlier wording of the station call.'
  assert.deepEqual(await decode(await encode(original)), original)
  await assert.rejects(encode({...account, evidence: [...account.evidence, account.evidence[0]]}))
  await assert.rejects(encode({...heard, evidence: account.evidence}))
})

test('windows recur and a missed call cannot unlock reception or a reply', () => {
  const listening = run(...fix, {khz:146520}, 'listen')
  const missed = play(listening, 'wait')
  assert.equal(missed.radio.listening, false)
  assert.equal(play(play(missed, 'listen'), 'log').step, 4)
  const heard = ['wait','listen','log'] as const
  const next = heard.reduce<Game>(play, missed)
  assert.equal(next.step, 5)
  assert.equal(next.minute, listening.minute + 30)
  assert.equal(next.evidence.at(-1)?.minute, next.minute)
  const home = run(...fix,...discover,...salvage,'connect',{khz:146520},'listen','identify','report')
  assert.equal(home.step, 6)
  assert.equal(home.called, false)
  const retry = run(...route.slice(0,-1),'wait','report')
  assert.equal(retry.called, false)
  assert.equal(retry.step, 6)
})

test('a version 1 contact keeps progress without inventing testimony', async () => {
  const { decode, encode } = await import('../src/save.ts')
  // Checksum from a completed df5d6ad export, before the station log was stored.
  const {minute, evidence, fieldStarted, ...game} = run(...route)
  const raw = JSON.stringify({mission:'first-contact',version:1,game,
    checksum:'32cfb9544a15237e61150896d69c0409731524f312306ffffd294a968f8933e5'})
  const migrated = await decode(raw)
  assert.equal(migrated.step, 7)
  assert.equal(migrated.evidence.at(-1)?.id, 'clue.e03')
  assert.deepEqual(await decode(await encode(migrated)), migrated)
  assert.equal(play(migrated,'ask-rowan').evidence.at(-1)?.id, 'clue.e01')
  await assert.rejects(decode(raw.replace('146520','146525')))
})

test('the manual counts between visits once the field diagnosis has started', () => {
  const back = run(...fix, ...discover, 'pack', 'travel', 'test', 'return', 'manual')
  const finish: Command[] = ['travel', 'test', ...salvage.slice(3)]
  assert.deepEqual(practice(finish.reduce(play, back)).at(-1)?.success, {support:'guided', firstAttempt:true})
  const earlier = run(...fix, ...discover, 'manual', ...salvage)
  assert.equal(practice(earlier).at(-1)?.success?.support, 'independent')
})

test('version 2 saves with field measurements retain the started diagnosis', async () => {
  const { decode, encode } = await import('../src/save.ts')
  const old = run(...fix, ...discover, ...salvage.slice(0,4), 'return')
  const { fieldStarted, ...game } = old
  const raw = JSON.stringify({mission:'first-contact',version:2,game,
    checksum:'3e7d63ccea49bdaecefa2112eb3386c0cab8ef20cc2ed5bc75beb5ca89c9e1c4'})
  const restored = await decode(raw)
  assert.equal(restored.fieldStarted, true)
  assert.equal(play(restored, 'manual').field.assisted, true)
  assert.equal(JSON.parse(await encode(restored)).version, 3)
})

test('reachable mission states round-trip and have a route to contact', async t => {
  const { decode, encode } = await import('../src/save.ts')
  const commands: Command[] = [
    'ask', 'start', 'continue', 'manual', 'wait', 'listen', 'log', 'FM', 'AM',
    {khz:146400}, {khz:146440}, {khz:146515}, {khz:146520}, {squelch:0}, {squelch:2}, {squelch:10},
    'pack', 'travel', 'test', 'take', 'return', 'connect', 'anonymous', 'identify', 'unclear', 'report', 'ask-rowan',
    {bench:0}, {bench:1}, {bench:2}, {bench:'Fuse'}, {bench:'Lead'}, {bench:'hint'},
    {bench:'power'}, {bench:'fit'}, {bench:'double'}, {bench:'halve'}, {bench:'load'},
  ]

  // Fold repeated calling windows, display text and completed tasks. Vary the
  // radio over representative settings to keep the reachable graph finite.
  function key(g: Game) {
    const bench = g.step <= 2 ? g.bench : g.step === 5 ? g.field : undefined
    return JSON.stringify([
      g.step, g.minute % 30, g.evidence.length, g.step === 0 && g.asked,
      bench && [bench.measured, bench.diagnosed, bench.on, bench.fixed, bench.resistance,
        bench.prediction, bench.assisted, bench.missedDiagnosis],
      g.step === 5 && [g.packed, g.away, g.testing, g.fieldStarted, g.microphone],
      [3,4,6].includes(g.step) && g.radio, g.connected, g.called, g.coached,
    ])
  }

  const start = newGame()
  const states = new Map([[key(start), start]])
  const parents = new Map<string, Set<string>>()
  const canFinish = new Set<string>()
  for (const [id, game] of states) {
    const restored = await decode(await encode(game))
    assert.deepEqual(restored, game)
    if (game.step === 7) canFinish.add(id)
    for (const command of commands) {
      const next = play(restored, command)
      if (next === restored) continue
      const child = key(next)
      if (!states.has(child)) states.set(child, next)
      if (!parents.has(child)) parents.set(child, new Set())
      parents.get(child)!.add(id)
    }
  }
  for (const id of canFinish) {
    for (const parent of parents.get(id) ?? []) canFinish.add(parent)
  }
  t.diagnostic('Checked ' + states.size + ' distinct mission states')
  assert.equal(canFinish.size, states.size)
})
