import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ready, resources, sheets } from '../src/toolkit/routing.ts'
import { cards } from '../src/toolkit/cards.ts'
import { groups, references } from '../src/technician/references.ts'
import { openJob, fileResult, work, jobs, recommend, leaveShop } from '../src/toolkit/book.ts'
import { consultReference, observations } from '../src/technician/readiness.ts'
import { day } from '../src/watchRecord.ts'
import { encode, decode, maxBytes } from '../src/save.ts'
import { afterEchoes } from './checkpoints.ts'
import { afterWatch } from './signed.ts'

test('one original pair of decisions per matrix ID, with unique alternatives in every group', () => {
  const matrix = readFileSync('docs/technician-2026-2030.md','utf8')
  const ids = [...matrix.matchAll(/^\| `tech\.([\w-]+)`/gm)].map(m=>m[1])
  assert.equal(ids.length,92)
  const rows = matrix.split('\n').filter(line=>line.startsWith('| `tech.'))
  assert.equal(rows.filter(line=>line.includes('| Gap |')).length,54)
  assert.equal(rows.filter(line=>line.endsWith('| Review |')).length,37)
  for (const [i,line] of rows.entries()) {
    const card = cards[ids[i]]
    assert.ok(line.includes('['+card.title+']') && line.includes(card.field[0]) && line.includes(card.teach[0]))
    assert.equal(line.includes('+ sheet'),!!sheets[ids[i]])
  }
  assert.deepEqual(Object.keys(cards),ids)
  assert.deepEqual([...new Set(ids.map(id=>cards[id].group))],groups)
  for (const id of ids) {
    const {title,why,field,teach,group} = cards[id]
    const heading = matrix.slice(0,matrix.indexOf('`tech.'+id+'`')).split('### ').at(-1)!
    assert.ok(heading.startsWith(group))
    assert.ok(title && why && field[0]!==teach[0])
    for (const decision of [field,teach]) {
      assert.ok(decision.every(Boolean))
      assert.notEqual(decision[1],decision[2])
    }
  }
})

test('the beacon explanation and licensing assignments match the operating references',()=>{
  const beacon = 'A beacon transmits a signal so others can observe propagation and reception.'
  assert.ok(references.T1A.includes(beacon))
  assert.ok(cards.beacon.why.includes(beacon))
  const sheet = Object.fromEntries(sheets.licensing.field)
  assert.equal(sheet['Entry class'],'Technician')
  assert.equal(sheet['Land station in Minnesota'],'FCC rules')
  assert.equal(sheet['Land station in Ontario'],'Canadian rules')
})

test('duty sheets reject incomplete and transposed assignments in both contexts', () => {
  for (const [key,sheet] of Object.entries(sheets)) {
    assert.ok(cards[key])
    for (const rows of [sheet.field,sheet.teach]) {
      const correct = rows.map(row=>row[1])
      assert.equal(new Set(resources(rows)).size,rows.length)
      assert.ok(ready(rows,correct))
      assert.ok(!ready(rows,correct.slice(1)))
      assert.ok(!ready(rows,correct.reverse()))
    }
  }
})

test('a reference also marks a suspended order guided', () => {
  const g = afterWatch()
  const r = leaveShop(openJob(g.region,'digital',10))
  const read = consultReference({...g,region:r},'T8D',11)
  assert.equal(read.region?.toolkit?.active,undefined)
  assert.equal(read.region?.toolkit?.log.digital.help,'guided')
})

test('opening is exposure, an incorrect choice or a hint survives leaving and restoring',async () => {
  const early = afterEchoes().region
  assert.equal(openJob(early,'bank',1),early)
  const game = afterWatch()
  let r = openJob(game.region,'meters',10)
  assert.equal(observations({...game,region:r}).at(-1)?.support,undefined)
  r = work(r,'miss',12)
  r = (await decode(await encode({...game,region:leaveShop(r)}))).region!
  r = fileResult(openJob(r,'meters',13),14)
  assert.equal(r.toolkit!.log.meters!.field!.support,'feedback')
  assert.equal(fileResult(r,15),r)
  r = openJob(r,'meters',16)
  r = consultReference({...game,region:r},'T7D',17).region!
  r = fileResult(r,18)
  assert.equal(r.toolkit!.log.meters!.teach!.support,'guided')
  assert.ok(!r.toolkit!.log.meters!.teach!.transfer)
  assert.ok(recommend(r.toolkit!,day+20).includes('meters'))
})

test('new context and spaced practice are distinct and waiting mid-task is not retention', () => {
  let r = afterWatch().region
  r = fileResult(openJob(r,'bank',1),2)
  r = fileResult(openJob(r,'bank',3),day+4)
  const teach = r.toolkit!.log.bank!.teach!
  assert.ok(teach.transfer && !teach.delayed)
  r = fileResult(openJob(r,'bank',2*day+5),2*day+6)
  const field = r.toolkit!.log.bank!.field!
  assert.ok(field.delayed && !field.transfer)
  assert.ok(!recommend(r.toolkit!,2*day+7).includes('bank'))
  assert.ok(recommend(r.toolkit!,3*day+7).includes('bank'))
})

test('the full book is bounded, rejects invalid activity keys and leaves canonical records alone',async () => {
  const g = afterWatch()
  let r = g.region
  for (let round=1;round<=4;round++) {
    for (const id of Object.keys(jobs)) {
      const now = 1800000000000+round*day
      r = fileResult(openJob(r,id,now),now)
    }
  }
  for (const id of Object.keys(jobs)) {
    r = work(openJob(r,id,1800000000000+5*day),'miss',1800000000000+5*day)
  }
  const raw = await encode({...g,region:r})
  assert.ok(Buffer.byteLength(raw)<maxBytes)
  const {toolkit,...base} = (await decode(raw)).region!
  assert.deepEqual(base,g.region)
  assert.deepEqual(toolkit,r.toolkit)
  await assert.rejects(encode({...g,region:{...r,toolkit:{...toolkit!,active:'other'}}}))
  await assert.rejects(encode({...g,region:{...r,watch:undefined}}))
})

test('quick repeats keep assistance until a fresh attempt starts a day later', () => {
  for (const help of ['hint','miss'] as const) {
    const support = help==='hint' ? 'guided' : 'feedback'
    let r = fileResult(work(openJob(afterWatch().region,'meters',10),help,11),12)
    r = fileResult(openJob(r,'meters',13),14)
    r = fileResult(openJob(r,'meters',day+11),day+15)
    assert.equal(r.toolkit!.log.meters.field!.support,support)
    assert.ok(recommend(r.toolkit!,day+15).includes('meters'))
    r = fileResult(openJob(r,'meters',day+16),day+17)
    r = fileResult(openJob(r,'meters',2*day+17),2*day+18)
    assert.equal(r.toolkit!.log.meters.field!.support,'independent')
    assert.ok(r.toolkit!.log.meters.field!.delayed)
  }
})

test('a later slip stays visible alongside the original independent transfer',async () => {
  const g = afterWatch()
  let r = g.region
  for (const at of [1,2,day+2]) r = fileResult(openJob(r,'meters',at),at)
  r = fileResult(work(openJob(r,'meters',2*day+3),'miss',2*day+4),2*day+5)
  const restored = await decode(await encode({...g,region:r}))
  const rows = observations(restored).filter(row=>row.note.includes('Teaching · Check probe placement'))
  assert.ok(rows.some(row=>row.support==='independent' && row.transfer))
  assert.ok(rows.some(row=>row.support==='feedback' && !row.transfer))
  assert.ok(recommend(r.toolkit!,2*day+6).includes('meters'))
})

test('a group note guides the other unfinished jobs in its group only', () => {
  let r = afterWatch().region
  for (const id of ['service','meters','bank']) r = openJob(r,id,10)
  const log = work(r,'hint',11).toolkit!.log
  assert.equal(log.bank.help,'guided')
  assert.equal(log.meters.help,'guided')
  assert.equal(log.service.help,undefined)
})

test('daily suggestions keep introducing new work while rotating overdue practice',() => {
  let r = afterWatch().region
  const seen = new Set<string>()
  for (let date=0; date<30; date++) {
    const now = (date+1)*day
    const picks = recommend(r.toolkit ?? {log:{}},now).slice(0,3)
    assert.equal(new Set(picks).size,3)
    assert.ok(picks.some(id=>!seen.has(id)), 'No new activity on day '+(date+1))
    for (const id of picks) {
      seen.add(id)
      r = fileResult(openJob(r,id,now),now)
    }
  }
  for (const id of Object.keys(jobs).slice(0,3)) assert.ok(r.toolkit!.log[id].teach)
})

test('control and telecommand references cover the limits of automation and secrecy',() => {
  for (const text of [references.T1D,cards['permitted-transmissions'].why]) {
    assert.match(text,/space station/i)
    assert.match(text,/model craft/i)
  }
  for (const text of [references.T1E,cards['control-mode'].why,cards.repeaters.why]) {
    assert.match(text,/every transmitting amateur station needs a control operator/i)
    assert.match(text,/automatic control/i)
  }
})
