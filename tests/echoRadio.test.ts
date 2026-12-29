import assert from 'node:assert/strict'
import { test } from 'node:test'
import { packet, pass, beacon } from '../src/echoRadio.ts'

test('the archive receiver needs sync and intact data, with two ways to reduce interference', () => {
  const rig = {baud:1200,battery:false,remote:false,attenuator:false}
  const noise = packet(rig,'Archive A')
  assert.equal(noise.result,'corrupt')
  assert.notEqual(noise.check,noise.expected)
  assert.equal(packet({...rig,baud:300},'Archive A').result,'rate')
  assert.equal(packet({...rig,attenuator:true},'Archive A').result,'weak')
  for (const setup of [{battery:true},{remote:true}]) {
    const clean = packet({...rig,...setup},'Archive A')
    assert.ok(clean.snr > noise.snr)
    assert.equal(clean.result,'verified')
    assert.equal(clean.check,clean.expected)
  }
  assert.deepEqual(packet(rig,'Archive A'),noise)
})

test('a training pass crosses the horizon and requires opposite corrections after closest approach', () => {
  assert.equal(beacon(0,436510),'hidden')
  assert.equal(beacon(8,436490),'hidden')
  assert.equal(beacon(1,436500),'detuned')
  assert.equal(beacon(1,436510),'received')
  assert.equal(beacon(4,436500),'received')
  assert.equal(beacon(7,436510),'detuned')
  assert.equal(beacon(7,436490),'received')
  assert.equal(pass(1).shift,-pass(7).shift)
  assert.ok(pass(4).elevation > pass(1).elevation)
})
