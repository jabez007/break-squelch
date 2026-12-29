import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame, play, type Game, type Command } from '../src/game.ts'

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
  await assert.rejects(decode(save.replace('"version":2', '"version":3')))
  await assert.rejects(decode('[]'))
  await assert.rejects(encode({...game, connected:false}))
  await assert.rejects(encode({...game, radio:{...game.radio, khz:0}}))
})

test('practice records distinguish hints from independent transfer and retain predictions', async () => {
  const { practice } = await import('../src/learning.ts')
  const { encode, decode } = await import('../src/save.ts')
  assert.deepEqual(practice(newGame()), [])
  const guided = run(...fix.slice(0,-1), {bench:'double'}, 'continue',
    ...discover, ...salvage.slice(0,3), {bench:'hint'}, ...salvage.slice(3), ...reply)
  const log = practice(await decode(await encode(guided)))
  assert.match(log.find(item => item.group === 'T5D')!.note, /halved/)
  assert.match(log.find(item => item.group === 'T7D')!.note, /help/)
  assert.match(practice(run(...route)).find(item => item.group === 'T7D')!.note, /First try/)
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
  const {minute, evidence, ...game} = run(...route)
  const raw = JSON.stringify({mission:'first-contact',version:1,game,
    checksum:'32cfb9544a15237e61150896d69c0409731524f312306ffffd294a968f8933e5'})
  const migrated = await decode(raw)
  assert.equal(migrated.step, 7)
  assert.equal(migrated.evidence.at(-1)?.id, 'clue.e03')
  assert.deepEqual(await decode(await encode(migrated)), migrated)
  assert.equal(play(migrated,'ask-rowan').evidence.at(-1)?.id, 'clue.e01')
  await assert.rejects(decode(raw.replace('146520','146525')))
})
