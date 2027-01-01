import assert from 'node:assert/strict'
import { test } from 'node:test'
import { afterWatch } from './signed.ts'
import { afterEchoes } from './checkpoints.ts'
import { settle } from '../src/neighbors.ts'
import { dispatch } from '../src/traffic.ts'
import { decode, encode } from '../src/save.ts'
import { openJob, leaveShop } from '../src/toolkit/book.ts'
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
