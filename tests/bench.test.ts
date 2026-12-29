import { test } from 'node:test'
import assert from 'node:assert/strict'
import { circuit, startBench, operate, type BenchAction } from '../src/bench.ts'

test('an open fuse drops the whole supply and the receiver draws no current', () => {
  const bench = startBench('Fuse')
  assert.deepEqual(circuit(bench), { volts: [12, 0, 0], amps: 0 })
  assert.equal(operate(bench, 'Fuse').diagnosed, false)
})

test('test both sides before isolating the fault and rebuild with power off', () => {
  let bench = startBench('Fuse')
  const send = (action: BenchAction) => { bench = operate(bench, action) }
  send(0)
  send(1)
  send('Lead')
  assert.equal(bench.diagnosed, false)
  send('Fuse')
  assert.ok(bench.diagnosed)
  send('fit')
  assert.equal(bench.fixed, false)
  send('power')
  send('fit')
  assert.equal(circuit(bench).amps, 0)
  send('power')
  assert.deepEqual(circuit(bench), { volts: [12, 12, 12], amps: 0.5 })
  send('load')
  assert.equal(circuit(bench).amps, 0.25)
  assert.ok(bench.assisted)
})

test('a prediction changes the load and retains the first attempt during experiments', () => {
  const powered = { ...startBench('Fuse'), diagnosed: true, fixed: true }
  const wrong = operate(powered, 'double')
  assert.equal(circuit(wrong).amps, 0.25)
  assert.equal(operate(wrong, 'halve').prediction, 'double')
  assert.equal(operate(wrong, 'load').resistance, 24)
  assert.equal(operate(powered, 'halve').prediction, 'halve')
})
