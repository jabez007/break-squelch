import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame, play, type Command } from '../src/game.ts'

const fix: Command[] = ['start', {bench: 0}, {bench: 1}, {bench:'Fuse'}, {bench:'power'}, {bench:'fit'}, {bench:'power'}, 'continue']
const discover: Command[] = [{khz:146520}, 'listen', 'log']
const salvage: Command[] = ['pack','travel','test', {bench:1}, {bench:2}, {bench:'Lead'}, {bench:'power'}, {bench:'fit'}, {bench:'power'}, 'continue','take','return']
const reply: Command[] = ['connect', {khz:146520}, 'listen', 'identify', 'report']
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
    'connect', {khz:146520}, 'listen', 'anonymous', ...reply)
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
  await assert.rejects(decode(save.replace('"version":1', '"version":2')))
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
