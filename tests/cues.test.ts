import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mentor, newGame, play } from '../src/game.ts'
import { cueAfter, recordings } from '../src/scene/cues.ts'
import { acknowledgement, call, routeRequest } from '../src/story.ts'
import { discover, fix, reply, salvage } from './checkpoints.ts'

test('captions reproduce the complete reception, response, request and mentor lines',() => {
  assert.equal(recordings.reception.map(([,text])=>text).join(' '),call)
  assert.equal(recordings.response.map(([,text])=>text).join(' '),acknowledgement)
  assert.equal(recordings.contact.slice(0,-1).map(([,text])=>text).join(' '),routeRequest)
  const heard = [...fix,...discover].reduce(play,newGame())
  assert.ok(mentor(heard).startsWith(recordings.home[0][1]))
  assert.equal(recordings.contact.at(-1)![1],mentor([...salvage,...reply].reduce(play,heard)))
})

test('only successful radio actions cue playback and testimony has no recording',() => {
  const receiver = fix.reduce(play,newGame())
  assert.equal(cueAfter(play(receiver,'listen'),'listen'),undefined)
  const tuned = play(receiver,{khz:146520})
  const heard = play(tuned,'listen')
  assert.equal(cueAfter(heard,'listen'),'reception')
  assert.equal(cueAfter(play(tuned,'log'),'log'),undefined)
  const logged = play(heard,'log')
  assert.equal(cueAfter(logged,'log'),'home')
  const home = salvage.reduce(play,logged)
  assert.equal(cueAfter(play(home,'identify'),'identify'),undefined)
  const ready = reply.slice(0,-2).reduce(play,home)
  assert.equal(cueAfter(play(ready,'report'),'report'),undefined)
  const response = play(ready,'identify')
  assert.equal(cueAfter(response,'identify'),'response')
  const confirmed = play(response,'report')
  assert.equal(cueAfter(confirmed,'report'),'contact')
  assert.equal(cueAfter(play(confirmed,'ask-rowan'),'ask-rowan'),undefined)
})
