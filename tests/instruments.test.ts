import { test } from 'node:test'
import assert from 'node:assert/strict'
import { indicator, loadBank, probe, transient, sweep, receive } from '../src/toolkit/instruments.ts'

test('a broken series element takes the supply drop, an open parallel leg leaves the other running', () => {
  const series = loadBank(6,200,'series','R2')
  assert.deepEqual(series.volts,[0,6])
  assert.equal(series.ma,0)
  assert.equal(probe(series,true,'Ω','R2'),'Isolate the supply before measuring resistance.')
  assert.equal(probe(series,false,'Ω','R2'),'OL · open')
  assert.match(probe(series,true,'mA','R1'),/short/)
  assert.equal(probe(series,true,'V','R2'),'6.00 V')
  assert.equal(loadBank(6,200,'parallel','R1').ma,30)
  assert.equal(loadBank(6,200,'series').mw,120)
  assert.equal(loadBank(6,200,'parallel').mw,540)
  assert.equal(loadBank(3,100,'parallel').ma,60)
})

test('RC charging voltage and RL current reach about 63 percent in one time constant', () => {
  assert.equal(transient('capacitor',100,10),3.79)
  assert.equal(transient('coil',100,1),37.93)
  assert.ok(transient('capacitor',200,10)<3.79)
})

test('the LED driver needs forward polarity and base drive and cannot exceed load current', () => {
  assert.equal(indicator(false,1,200),0)
  assert.equal(indicator(true,0,200),0)
  assert.equal(indicator(true,0.05,200),5)
  assert.equal(indicator(true,1,200),10)
  assert.equal(indicator(true,1,400),5)
})

test('the sweep separates a reactive load, cable masking and polarization loss', () => {
  const points = sweep('whip',50,0,false)
  const match = points.find(p=>p.mhz===150)!
  assert.equal(match.x,0)
  assert.equal(match.swr,1)
  assert.equal(match.reflected,0)
  assert.equal(points[0].x<0,true)
  assert.ok(sweep('dipole',100,0,false).at(-1)!.x>0)
  const lossy = sweep('whip',50,3,false)[0]
  assert.ok(lossy.swr<points[0].swr && lossy.delivered<points[0].delivered)
  assert.equal(lossy.loadSWR,points[0].loadSWR)
  const crossed = sweep('whip',50,0,true).find(p=>p.mhz===150)!
  assert.equal(crossed.swr,match.swr)
  assert.ok(crossed.relative<match.relative)
})

test('a narrow USB filter excludes adjacent energy but clips a wider packet channel', () => {
  assert.equal(receive(false,'USB',12,0).outcome,'overlap')
  assert.equal(receive(false,'USB',3,0).outcome,'copy')
  assert.equal(receive(true,'FM',3,0).outcome,'clipped')
  assert.equal(receive(true,'USB',12,0).outcome,'mode')
  assert.equal(receive(true,'FM',12,0).outcome,'copy')
  assert.equal(receive(true,'FM',12,2).outcome,'clipped')
})
