import { test } from 'node:test'
import assert from 'node:assert/strict'
import { receive, newRadio, strength } from '../src/radio.ts'

test('tuning, demodulation and squelch independently affect the copied words', () => {
  const clear = { ...newRadio(), khz: 146520 }
  assert.match(receive(clear).text, /Millcross/)
  assert.ok(receive(clear).readable)
  assert.ok(strength(146520) > strength(146515))
  for (const change of [{ khz: 146515 }, { mode: 'AM' as const }, { squelch: 10 }]) {
    const result = receive({ ...clear, ...change })
    assert.equal(result.readable, false)
    assert.doesNotMatch(result.text, /Millcross/)
  }
  assert.equal(receive({ ...clear, khz: 146440 }).readable, false)
})

test('the beacon remains on between voice calls and the radio gives no words away', () => {
  const dial = {...newRadio(), khz:146520, squelch:0}
  assert.equal(receive(dial, 19 * 60).readable, false)
  assert.doesNotMatch(receive(dial, 19 * 60).text, /Millcross|Rowan/)
  assert.equal(strength(146520, 19 * 60), 1)
  assert.equal(strength(146440, 19 * 60), 6)
  assert.equal(receive(dial, 19 * 60 + 20).readable, true)
})
