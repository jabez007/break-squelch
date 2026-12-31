import test from 'node:test'
import assert from 'node:assert/strict'
import { pendingReceipt, complete } from './checkpoints.ts'
import { afterWatch } from './signed.ts'
import { dispatch } from '../src/traffic.ts'
import { encode, decode } from '../src/save.ts'
import { settle, type VisitAction } from '../src/neighbors.ts'
import { encounter, collection } from '../src/encounters.ts'
import type { Region } from '../src/region.ts'

const start = () => complete(pendingReceipt().region)
const follow = (r:Region,...actions:VisitAction[]) => actions.reduce(settle,r)
const mill = (r=start()) => follow(r,'Millcross','hello','tally','tags','propose')

test('Only the acknowledged agreement opens the roads. Travel and meeting are distinct',async () => {
  const before = pendingReceipt().region
  assert.equal(settle(before,'Millcross'),before)
  const r = start()
  const visit = settle(r,'Millcross')
  assert.equal(encounter(visit,'person').clip,'rowan-meet')
  assert.equal(dispatch(visit,'call'),visit)
  assert.equal(dispatch(visit,'shack'),visit)
  assert.equal(settle(visit,'propose'),visit)
  const met = follow(visit,'hello','Northlight','Millcross')
  assert.equal(encounter(met,'person').clip,undefined)
  assert.deepEqual(met.traffic?.seeds.messages,r.traffic?.seeds.messages)
  assert.equal(collection(mill()).status,'waiting')
  const deferred = settle(mill(),'defer')
  assert.equal(collection(deferred).status,'deferred')
  assert.equal(settle(deferred,'book'),deferred)
  assert.equal(collection(settle(deferred,'resume')).status,'waiting')
  const game = afterWatch()
  const save = await encode({...game,region:mill(game.region)})
  assert.deepEqual((await decode(save)).region?.watch,game.region.watch)
  await assert.rejects(decode(save.replace('"version":4','"version":3')))
})
