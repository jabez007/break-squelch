import { test } from 'node:test'
import assert from 'node:assert/strict'
import { afterEchoes, complete, field, pendingReceipt } from './checkpoints.ts'
import { journey, type Step } from '../src/echoes.ts'
import { decode, encode } from '../src/save.ts'
import { settle, type VisitAction } from '../src/neighbors.ts'
import type { Region } from '../src/region.ts'
import { bulletin, relationship, timeline } from '../src/investigation.ts'
import { seedComparison, leads } from '../src/remember.ts'

const run = (r:Region,...steps:Step[]) => steps.reduce(journey,r)
const trip = (r:Region,...steps:VisitAction[]) => steps.reduce(settle,r)
const g = pendingReceipt()
const start = () => complete(g.region)
const restore = async (region:Region) => (await decode(await encode({...g,region}))).region!

test('A Receipt With No Delivery keeps the workshop request distinct from the mill and the modern tally',async ()=>{
  const r = run(start(),'open','visit',{lead:'mill'},{note:'request'})
  assert.equal(r.echo!.book.lead,undefined)
  assert.equal(r.echo!.book.request,undefined)
  assert.match(seedComparison(r),/unverified/)
  const filed = run(r,{lead:'network'},'ledger',{note:'request'},'return')
  assert.equal(filed.echo!.book.lead?.id,'network')
  const town = trip(await restore(filed),'Millcross','hello','tally','tags','propose')
  assert.ok(!leads(town).some(l=>l.id==='mill'))
  const delivered = trip(town,'remember','Riverbend','hello','book','Millcross','wait-cart','load','Riverbend','receipt','Northlight')
  assert.match(seedComparison(delivered),/signed/)
  const again = run(delivered,'open','visit',{lead:'mill'},{note:'request'})
  assert.equal(again.echo!.book.request,filed.echo!.book.request)
  assert.equal(again.echo!.book.lead?.id,'mill')
  assert.deepEqual((await restore(again)).echo,again.echo)
  await assert.rejects(restore({...again,neighbors:{...again.neighbors,memory:undefined}}))
})

test('copies, unresolved pairs and a shelved reference survive a return without extra evidence',async ()=>{
  let r = run(start(),'open',...field,{note:'copies'},{note:'shelf'})
  assert.deepEqual(r.echo!.book,{})
  r = run(r,'copy',{note:'copies'},{note:'reference'},{question:['clue.e06','clue.e07']},'return','open',{note:'shelf'})
  const e = r.echo!
  assert.equal(relationship('clue.e07','copy.e07'),'copy')
  assert.equal(relationship('clue.e06','clue.e07'),'unknown')
  assert.equal(relationship('clue.e07','clue.e09'),'independent')
  assert.ok(e.book.shelf)
  assert.ok(e.book.copies)
  assert.equal(e.conclusions.length,0)
  assert.deepEqual((await restore(r)).echo,e)
  await assert.rejects(restore({...r,echo:{...e,records:e.records.filter(a=>a.id!=='copy.e07')}}))
  await assert.rejects(restore({...r,echo:{...e,book:{...e.book,reference:undefined}}}))
  await assert.rejects(restore({...r,echo:{...e,book:{...e.book,question:{minute:r.minute,links:['clue.e09','clue.e06']}}}}))
})

test('Ev can wait. Discussion requires a visit and the actual log, and cannot create a fallback',async ()=>{
  const r = run(start(),'open',{note:'talk'},{note:'plan'},'visit','return','open',{note:'later'},{note:'talk'})
  assert.equal(r.echo!.book.blank?.id,'later')
  assert.deepEqual(r.echo!.records,[])
  const back = await restore(r)
  const talked = run(back,'log','log',{note:'talk'},{note:'reflect'},{note:'plan'})
  assert.equal(talked.echo!.records.length,1)
  assert.equal(talked.echo!.book.reflection,undefined)
  assert.equal(talked.echo!.book.plan?.site,undefined)
  assert.equal(talked.watch,undefined)
  const end = afterEchoes().region
  const ready = run(end,'open',{note:'talk'},{note:'reflect'},{note:'plan'})
  const e = ready.echo!
  assert.ok(e.book.reflection)
  assert.deepEqual(e.records,end.echo!.records)
  assert.deepEqual(e.skills,end.echo!.skills)
  assert.deepEqual((await restore(ready)).echo,e)
  await assert.rejects(restore({...ready,echo:{...e,book:{...e.book,plan:{...e.book.plan!,site:'Ridge'}}}}))
  await assert.rejects(restore({...ready,echo:{...e,conclusions:e.conclusions.map(c=>({...c,text:'Unsupported'}))}}))
})

test('no bulletin before recovery, no inferred words, dates or independent carbon',async ()=>{
  const r = run(start(),'open',...field,'copy')
  const before = r.echo!.records
  assert.equal(timeline(before).filter(row=>row[0].includes('D−1')).length,1)
  assert.doesNotMatch(JSON.stringify(timeline(before)),/restoration|Month 2/)
  const filed = run(r,'file')
  const records = filed.echo!.records
  const fragment = records.find(a=>a.id==='clue.e08')!
  assert.equal(bulletin.map(p=>p.text).join(' '),'[…] bulletin forty-seven. Regional restoration not confirmed. Local operators: preserve your observations. Continue coordination […]')
  assert.equal(fragment.text,bulletin.map(p=>p.text).join(' '))
  assert.ok(timeline(records).some(row=>row[0]==='D+11 to D+24'))
  fragment.text = 'An unverified replacement'
  await assert.rejects(restore(filed))
})
