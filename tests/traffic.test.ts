import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { decode, encode } from '../src/save.ts'
import { startRegion, type Region } from '../src/region.ts'
import { requestIds } from '../src/trafficContent.ts'
import { board, dispatch, phase, stationStatus, type Operation } from '../src/traffic.ts'

const game = async () => decode(await readFile('tests/fixtures/regional-v3.json','utf8'))
const run = (r:Region,...ops:Operation[]) => ops.reduce(dispatch,r)
const mill = {tune:{khz:146520,offset:0}} as const
const relay = {tune:{khz:146940,offset:-600,tone:100}} as const
const direct = {tune:{khz:146550,offset:0,antenna:'vertical',placement:'mast',watts:5}} as const
const offer = 'OFFER SIX SEED BAGS AT LANDING'
const reply = 'SEND FOUR KEEP TWO FOR MILL'
const seed = (op:'accept'|'receive'|'record'|'send'|'ack'|'hint') => ({request:'seeds' as const,op})
const copy = (text:string) => ({request:'seeds' as const,op:'write' as const,text})

test('station evidence distinguishes hearing from a two-way contact and survives retuning', () => {
  const r = startRegion(1190)
  assert.equal(stationStatus(r,'Millcross'),'Two-way')
  assert.equal(stationStatus(r,'Riverbend'),'Known')
  const heard = run(r,direct,{tune:{watts:0.25}},'call',mill,'call')
  assert.equal(stationStatus(heard,'Riverbend'),'Heard')
  assert.equal(stationStatus(run(heard,direct,'call'),'Riverbend'),'Two-way')
  assert.equal(dispatch(r,seed('accept')),r)
})

test('a relay needs an exact copy, live recipient, receipt and acknowledged return',async () => {
  const g = await game()
  let r = run(g.region!,seed('accept'),seed('receive'))
  assert.equal(phase(r.traffic!.seeds),'accepted')
  r = run(r,mill,'wait',seed('receive'),seed('record'),copy('OFFER TWO'),seed('record'))
  assert.equal(phase(r.traffic!.seeds),'received')
  assert.match(r.traffic!.seeds.notice,/copy/i)
  r = run(r,copy(offer.toLowerCase()),seed('record'),seed('send'))
  assert.equal(phase(r.traffic!.seeds),'recorded')
  r = run(r,relay,seed('send'))
  assert.match(r.traffic!.seeds.notice,/off watch/)
  r = run(r,direct,'wait',relay,seed('send'))
  assert.match(r.traffic!.seeds.notice,/simplex only/)
  r = run(r,direct,copy('OFFER TEN SEED BAGS AT LANDING'),seed('send'))
  assert.equal(phase(r.traffic!.seeds),'recorded')
  r = run(r,copy(offer),seed('send'))
  assert.equal(phase(r.traffic!.seeds),'sent')
  r = run(r,mill,seed('ack'))
  assert.equal(phase(r.traffic!.seeds),'sent')
  r = run(r,direct,seed('ack'))
  assert.equal(phase(r.traffic!.seeds),'received')
  assert.equal(r.traffic!.seeds.messages[1].content,reply)
  r = run(r,copy(reply),seed('record'),mill,'wait',seed('send'))
  assert.equal(phase(r.traffic!.seeds),'sent')
  r = dispatch(r,seed('ack'))
  assert.equal(phase(r.traffic!.seeds),'complete')
  assert.deepEqual(dispatch(r,seed('ack')),r)
  assert.equal(r.traffic!.seeds.messages[0].copy?.support,'feedback')
  assert.equal(r.traffic!.seeds.messages[1].copy?.support,'independent')
  assert.deepEqual((await decode(await encode({...g,region:r}))).region,r)
})

test('a one-way announcement reveals work but cannot pass the direct radio check',async () => {
  const g = await game()
  const task = (op:'accept'|'receive'|'record'|'send'|'ack') => ({request:'landing' as const,op})
  const heard = run(g.region!,direct,{tune:{watts:0.25}},'monitor')
  assert.equal(heard.traffic!.landing.found,'radio')
  assert.equal(dispatch(g.region!,'call').traffic!.landing.found,'conversation')
  const accepted = run(heard,task('accept'),seed('accept'),seed('hint'),task('receive'))
  assert.equal(phase(accepted.traffic!.landing),'accepted')
  assert.match(accepted.traffic!.landing.notice,/too weak/)
  const moved = run(accepted,'travel','radio',task('receive'))
  const m = moved.traffic!.landing.messages[0]
  assert.equal(m.received.site,'Ridge')
  assert.equal(m.received.support,'feedback')
  const done = run(moved,{request:'landing',op:'write',text:m.content},task('record'),mill,'wait',task('send'),task('ack'))
  assert.equal(phase(done.traffic!.landing),'complete')
  assert.equal(phase(done.traffic!.seeds),'accepted')
  assert.equal(done.traffic!.seeds.guided,true)
  assert.equal(done.traffic!.landing.guided,false)
  const restored = await decode(await encode({...g,region:done}))
  assert.deepEqual(restored.region,done)
})

test('a later watch offers a fresh exchange and preserves the first receipt',async () => {
  const g = await game()
  const received = run(g.region!,seed('accept'),mill,'wait',seed('receive'))
  const recorded = run(received,copy(offer),seed('record'))
  const sent = run(recorded,relay,'wait',seed('send'))
  assert.equal(sent.minute,22*60)
  assert.equal(sent.traffic!.seeds.messages[0].sent?.via,true)
  const returning = run(sent,seed('ack'),copy(reply),seed('record'))
  const done = run(returning,mill,'wait',seed('send'),seed('ack'))
  const repeat = {op:'repeat',request:'seeds'} as const
  assert.equal(dispatch(done,repeat),done)
  const second = run(done,'wait',repeat,seed('receive'))
  assert.equal(second.traffic!.seeds.round,2)
  assert.notEqual(second.traffic!.seeds.messages[0].content,offer)
  assert.deepEqual(second.traffic!.seeds.first,done.traffic!.seeds.messages)
  for (const region of [received,recorded,sent,returning,done,second]) {
    const raw = await encode({...g,region})
    assert.equal(JSON.parse(raw).version,5)
    assert.deepEqual((await decode(raw)).region,region)
    await assert.rejects(decode(raw.replace('"version":5','"version":3')))
  }
  const bad = structuredClone(done)
  delete bad.traffic!.seeds.messages[0].ack
  await assert.rejects(encode({...g,region:bad}))
  await assert.rejects(encode({...g,region:{...startRegion(g.minute),traffic:done.traffic}}))
})

test('manual guidance and a retry affect only unfinished evidence',async () => {
  const g = await game()
  const guided = run(g.region!,seed('accept'),'manual',mill,'wait',seed('receive'),copy(offer),seed('record'))
  assert.equal(guided.traffic!.seeds.messages[0].copy?.support,'guided')
  const independent = run(g.region!,seed('accept'),mill,'wait',seed('receive'),copy(offer),seed('record'),'manual',relay,'wait',seed('send'))
  assert.equal(independent.traffic!.seeds.messages[0].copy?.support,'independent')
  assert.equal(independent.traffic!.seeds.messages[0].sent?.support,'guided')
})

test('a version 4 export can resume between relay and acknowledgment', async () => {
  const raw = await readFile('tests/fixtures/traffic-v4.json','utf8')
  const g = await decode(raw)
  assert.deepEqual(JSON.parse(await encode(g)),{...JSON.parse(raw),version:5})
  assert.equal(phase(g.region!.traffic!.seeds),'sent')
  assert.equal(phase(dispatch(g.region!,seed('ack')).traffic!.seeds),'received')
})

test('the direct check updates the existing station and map records',async () => {
  const g = await game()
  const r = run({...g.region!,direct:null},'monitor',{request:'landing',op:'accept'},direct,{request:'landing',op:'receive'})
  assert.equal(r.direct?.reading?.reason,'contact')
  assert.equal(r.last?.reading?.via,false)
  assert.equal(r.last?.minute,r.traffic!.landing.messages[0].received.minute)
})

test('a receipt cannot come from the wrong channel and an import cannot hide the seed request',async () => {
  const g = await decode(await readFile('tests/fixtures/traffic-v4.json','utf8'))
  const r = dispatch(g.region!,seed('ack'))
  const wrong = structuredClone(r)
  wrong.traffic!.seeds.messages[0].ack!.khz = 146520
  await assert.rejects(encode({...g,region:wrong}))
  const blank = run(g.region!,{request:'landing',op:'accept'})
  const hidden = structuredClone(blank)
  hidden.traffic!.seeds = {messages:[],notice:'',errors:0,guided:false,draft:'',round:1}
  await assert.rejects(encode({...g,region:hidden}))
})

test('radio refusals expire on a station change without losing copy or transmission status',async () => {
  const g = await game()
  const wrongStation = run(g.region!,seed('accept'),seed('receive'))
  assert.match(wrongStation.traffic!.seeds.notice,/station memory/)
  const tuned = run(wrongStation,mill)
  assert.equal(tuned.traffic!.seeds.notice,'')
  const quiet = dispatch(tuned,seed('receive'))
  assert.match(quiet.traffic!.seeds.notice,/off watch/)
  const ready = dispatch(quiet,'wait')
  assert.equal((await decode(await encode({...g,region:ready}))).region!.traffic!.seeds.notice,'')
  const checked = run(ready,seed('receive'),copy(offer),seed('record'),relay)
  assert.match(checked.traffic!.seeds.notice,/Copy checked/)
  const failed = dispatch(checked,seed('send'))
  assert.match(failed.traffic!.seeds.notice,/off watch/)
  assert.match(dispatch(failed,'travel').traffic!.seeds.notice,/Copy checked/)
  const sent = run(failed,'wait',seed('send'),mill)
  assert.match(sent.traffic!.seeds.notice,/Sent\./)
  assert.match(run(sent,seed('ack'),relay).traffic!.seeds.notice,/Sent\./)
})

test('an unpowered relay does not cost independent credit after recovery',async () => {
  const g = await game()
  const r = run(g.region!,seed('accept'),mill,'wait',seed('receive'),copy(offer),seed('record'),
    'travel','power','radio',relay,'wait',seed('send'))
  assert.match(r.traffic!.seeds.notice,/No carrier/)
  assert.equal(r.traffic!.seeds.errors,0)
  const powered = run(r,'workbench','power','radio')
  assert.match(powered.traffic!.seeds.notice,/Copy checked/)
  const sent = dispatch(powered,seed('send'))
  assert.equal(sent.traffic!.seeds.messages[0].sent?.support,'independent')
})

test('concurrent traffic checkpoints round-trip through the first exchange and practice',async t => {
  const g = await game()
  // Fold equivalent watches, attempts and wording. Keep the leg, draft quality and first receipt.
  function key(r:Region) {
    const tickets = board(r)
    return JSON.stringify([r.rig.khz,...requestIds.map(id => {
      const ticket = tickets[id]
      const draft = !ticket.draft ? 'empty' : ticket.draft === ticket.messages.at(-1)?.content ? 'exact' : 'partial'
      return [phase(ticket),ticket.messages.length,ticket.round,draft]
    })])
  }

  const initial = g.region!
  const states = new Map([[key(initial),initial]])
  function visit(next:Region) {
    const child = key(next)
    if (!states.has(child)) states.set(child,next)
  }

  let bothPracticed = false
  for (const region of states.values()) {
    const restored = (await decode(await encode({...g,region}))).region!
    assert.deepEqual(restored,region)
    const tickets = board(restored)
    if (requestIds.every(id => tickets[id].first && phase(tickets[id]) === 'complete')) bothPracticed = true
    for (const channel of [direct,relay,mill]) visit(run(restored,channel,'wait'))
    visit(dispatch(restored,'monitor'))
    for (const request of requestIds) {
      const ticket = tickets[request]
      for (const op of ['accept','receive','record','send','ack'] as const) visit(dispatch(restored,{request,op}))
      const message = ticket.messages.at(-1)
      if (message) {
        for (const text of ['',message.content.split(' ')[0],message.content]) {
          visit(dispatch(restored,{request,op:'write',text}))
        }
      }
      if (ticket.round === 1) visit(run(restored,'wait',{request,op:'repeat'}))
    }
  }
  assert.ok(bothPracticed)
  t.diagnostic('Checked ' + states.size + ' distinct traffic checkpoints')
})
