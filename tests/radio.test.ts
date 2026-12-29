import { test } from 'node:test'
import assert from 'node:assert/strict'
import { receive, newRadio, strength } from '../src/radio.ts'

test('tuning, demodulation and squelch independently affect the copied words', () => {
  const clear = { ...newRadio(), khz: 146520 }
  assert.match(receive(clear).text, /Alder/)
  assert.ok(receive(clear).readable)
  assert.ok(strength(146520) > strength(146515))
  for (const change of [{ khz: 146515 }, { mode: 'AM' as const }, { squelch: 10 }]) {
    const result = receive({ ...clear, ...change })
    assert.equal(result.readable, false)
    assert.doesNotMatch(result.text, /Alder/)
  }
  assert.equal(receive({ ...clear, khz: 146440 }).readable, false)
})
