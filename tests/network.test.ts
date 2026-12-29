import { test } from 'node:test'
import { scheduled, nextWindow, simplexWindowText, windowText } from '../src/schedule.ts'
import assert from 'node:assert/strict'
import { assess, freeSpace, initialRig, repeater, type Rig } from '../src/network.ts'

const evening = 20 * 60
const call = (settings: Partial<Rig> = {}, online = false, minute = evening) =>
  assess({ ...initialRig, ...settings }, 'Northlight', minute, online)
const via = { khz: 146940, offset: -600, tone: 100, placement: 'mast' } as const

test('free-space loss has a physical scale and a six dB distance penalty per doubling', () => {
  assert.ok(Math.abs(freeSpace(146520, 1) - 75.77) < 0.1)
  assert.ok(Math.abs(freeSpace(146520, 18) - freeSpace(146520, 9) - 6.02) < 0.01)
})

test('terrain, gain, placement and power matter on each leg of a simplex exchange', () => {
  const weak = call()
  assert.equal(weak.reason, 'weak-rx')
  assert.ok(weak.down.obstruction > 15)
  const raised = { placement: 'mast', antenna: 'beam', watts: 0.25 } as const
  const oneWay = call(raised)
  assert.ok(oneWay.down.dbm > weak.down.dbm)
  assert.ok(oneWay.down.obstruction < weak.down.obstruction)
  assert.equal(oneWay.heard, true)
  assert.equal(oneWay.reason, 'weak-tx')
  const strong = call({...raised, watts:5})
  assert.equal(strong.down.dbm, oneWay.down.dbm)
  assert.equal(strong.reason, 'contact')
  assert.equal(assess(initialRig, 'Ridge', evening, false).reason, 'contact')
})

test('hearing the output is independent of access to the input', () => {
  assert.equal(repeater.output + via.offset, repeater.input)
  assert.equal(call(via).reason, 'offline')
  for (const offset of [0, 600] as const) {
    const wrong = call({...via, offset}, true)
    assert.ok(wrong.heard)
    assert.equal(wrong.reason, 'offset')
  }
  assert.equal(call({...via, tone:0}, true).reason, 'tone')
  assert.equal(call({...via, tone:88.5}, true).reason, 'tone')
  assert.equal(call({...via, mode:'AM'}, true).reason, 'mode')
  assert.equal(call({...via, squelch:10}, true).reason, 'muted')
  assert.equal(call({khz:repeater.input}, true).reason, 'input')
  assert.equal(call({khz:146545}, true).reason, 'detuned')
  assert.equal(call(via, true).reason, 'contact')
  assert.equal(call({...via, antenna:'vertical', watts:0.25}, true).reason, 'contact')
})

test('two stations have independent repeating schedules', () => {
  assert.equal(call(via, true, evening + 12).reason, 'quiet')
  assert.equal(call(via, true, evening + 30).reason, 'contact')
  assert.equal(call({khz:146520}).reason, 'quiet')
  assert.equal(call({khz:146520}, false, evening + 20).reason, 'contact')
})

test('field notes and next watch agree with every scheduled minute', () => {
  for (const station of ['Millcross','Riverbend'] as const) {
    const openings = []
    for (let minute = evening; minute < evening + 60; minute++) {
      if (!scheduled(station,minute) || scheduled(station,minute-1)) continue
      assert.equal(nextWindow(station,minute-1),minute)
      let end = minute
      while (end < minute + 60 && scheduled(station,end)) end++
      openings.push({start:':' + String(minute % 60).padStart(2,'0'),duration:end-minute})
    }
    assert.equal(windowText(station),openings[0].duration + ' minutes at ' + openings.map(w => w.start).join(' and '))
  }
})

test('Riverbend keeps a simplex watch while its relay receiver is off duty', () => {
  const watch = 21 * 60 + 30
  const unavailable = call(via,true,watch)
  assert.equal(unavailable.reason,'simplex-only')
  assert.equal(unavailable.level,0)
  assert.equal(call({...via,khz:146550,offset:0,antenna:'beam',watts:5},true,watch).reason,'contact')
  assert.equal(assess(initialRig,'Ridge',watch,true).reason,'contact')
  assert.equal(call(via,true,watch + 12).reason,'quiet')
  assert.equal(call(via,true,watch + 30).reason,'contact')
  assert.equal(call(via,true,watch + 1440).reason,'simplex-only')
})

test('the Riverbend note gives the first simplex-only watch and its recurrence', () => {
  const starts = []
  for (let minute = 0; minute < 1440; minute++) {
    if (call(via,true,minute).reason === 'simplex-only' && !scheduled('Riverbend',minute-1)) starts.push(minute)
  }
  assert.deepEqual(starts,Array.from({length:12},(_,i) => 90 + i * 120))
  assert.equal(simplexWindowText(),'Every 2 hours starting at 01:30 local, Riverbend listens on simplex only.')
})
