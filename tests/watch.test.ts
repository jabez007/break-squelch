import { test } from 'node:test'
import assert from 'node:assert/strict'
import { afterEchoes, pendingReceipt } from './checkpoints.ts'
import { standWatch, type WatchAction } from '../src/watch.ts'
import { bridge } from '../src/watchBench.ts'
import { consultReference, observations, watchPractice } from '../src/technician/readiness.ts'
import { day, dueAt, nextDuty } from '../src/watchRecord.ts'
import { assignments, steps } from '../src/watchContent.ts'
import type { Region } from '../src/region.ts'
import { decode, encode, maxBytes } from '../src/save.ts'

const start = 2000000
const run = (r:Region,...actions:WatchAction[]) => actions.reduce((state,a) => standWatch(state,a,start),r)
const duty = (r:Region) => nextDuty(r.watch!.current)
const plan = {isolated:true,clear:true,access:true,fuse:true,minutes:2,amps:2} as const
const ready:WatchAction[] = ['start',{plan},'checkPower',{measure:'installed'},{measure:'near'},
  {predict:'same'},{measure:'far'},{repair:'feeder'},{measure:'installed'}]
const nia = {tune:{khz:146550,offset:0}} as const
const rowan = {tune:{khz:146520,offset:0}} as const
const id = {identify:true} as const
const contact:WatchAction[] = [nia,{book:'Riverbend'},'listen','yield','listen',id,{call:'check'},'clarify']

test('the watch requires the filed chronology, a safe plan and an isolated, retested repair', () => {
  const early = pendingReceipt().region!
  assert.equal(run(early,'start'),early)
  const r = afterEchoes().region
  for (const bad of [{isolated:false},{clear:false},{access:false},{fuse:false},{minutes:5},{amps:1}] as const) {
    const unsafe = run(r,'start',{plan:{...plan,...bad}},'checkPower',{call:'open'})
    assert.equal(duty(unsafe),'power')
    assert.ok(unsafe.watch!.current.missed)
  }
  assert.deepEqual(bridge('watch','far'),{swr:4,reflected:360})
  assert.deepEqual(bridge('drill','far'),{swr:1,reflected:0})
  const test = run(r,...ready.slice(0,4),{repair:'feeder'})
  assert.equal(duty(test),'match')
  const wrong = run(test,...ready.slice(4,7),{repair:'antenna'})
  assert.equal(wrong.watch!.current.line.repaired,false)
  const fixed = run(wrong,{repair:'feeder'})
  assert.equal(duty(fixed),'match')
  const checked = run(fixed,{measure:'installed'})
  assert.equal(checked.watch!.current.events[1].support,'feedback')
})

test('a prediction before the far reading does not grade a diagnosis', () => {
  const r = afterEchoes().region
  for (const prediction of ['lower','same'] as const) {
    const done = run(r,...ready.slice(0,5),{predict:prediction},...ready.slice(6))
    const event = done.watch!.current.events[1]
    assert.equal(event.support,'independent')
    assert.ok(event.note.includes('Predicted '+prediction))
  }
})

test('off watch, busy, muted, wrong ID and simplex-only windows never deliver a call', () => {
  const prepared = run(afterEchoes().region,...ready)
  const call = {call:'check'} as const
  const missed = run(prepared,nia,'listen',call)
  assert.match(missed.watch!.current.notice,/off watch/)
  const busy = run(missed,{book:'Riverbend'},'listen',call)
  assert.match(busy.watch!.current.notice,/in use/)
  const muted = run(busy,'yield',{tune:{squelch:10}},'listen',call)
  assert.match(muted.watch!.current.notice,/muted/)
  const anonymous = run(muted,{tune:{squelch:1}},'listen',call)
  assert.match(anonymous.watch!.current.notice,/ID/)
  const retry = run(anonymous,id,call)
  assert.equal(duty(retry),'copy')
  assert.equal(retry.watch!.current.events.at(-1)?.support,'feedback')
  const relay = run(prepared,{tune:{khz:146940,offset:-600,tone:100}},id)
  const unavailable = run({...relay,minute:1531},'listen',call)
  assert.match(unavailable.watch!.current.notice,/simplex/)
  assert.equal(duty(run(unavailable,nia,'listen',call)),'copy')
  assert.equal(duty(run(unavailable,{book:'Riverbend'},'yield','listen',call)),'copy')
})

test('both shifts preserve evidence across every save and the drill cannot overwrite the first log',async () => {
  const g = afterEchoes()
  let r = g.region
  for (const scenario of ['watch','drill'] as const) {
    const practice = scenario === 'drill'
    const at = start + (practice ? day : 0)
    const prep:WatchAction[] = practice ? ['drill',{plan:{...plan,amps:3,minutes:1}},'checkPower',
      {measure:'installed'},{measure:'near'},{predict:'lower'},{measure:'far'},{repair:'antenna'},{measure:'installed'}] : ready
    const route:WatchAction[] = [...prep,...contact,{draft:assignments[scenario].priority},'copy',{call:'receipt'},
      rowan,{book:'Millcross'},'listen',id,{call:'open'},{call:'hold'},{call:'relay'},practice?'correct':{call:'ack'},{call:'release'},
      nia,{book:'Riverbend'},'yield','listen',{call:'routine'},id,{call:'close'}]
    for (const action of route) {
      if (action==='correct') {
        assert.equal(duty(run(r,{call:'ack'})),'ack')
        assert.equal(duty(run(r,nia,'correct')),'ack')
      }
      const next = standWatch(r,action,at)
      const raw = await encode({...g,region:next})
      assert.ok(new TextEncoder().encode(raw).length <= maxBytes)
      r = (await decode(raw)).region!
      assert.deepEqual(r,next)
    }
    assert.equal(duty(r),'file')
    const ack = r.watch!.current.events.find(e => e.duty === 'ack')!
    if (practice) assert.match(ack.note,/Corrected.*SOUTH RAMP/)
    assert.equal(duty(run(r,{file:ack.minute-1})),'file')
    r = standWatch(r,{file:ack.minute},at)
    assert.deepEqual(r.watch!.current.events.map(e => e.duty),steps)
    assert.ok(r.watch!.current.events.every(e => e.support === 'independent'))
    assert.equal(dueAt(r.watch!),at+day)
    const matching = watchPractice(r.watch!).filter(item => item.group === 'T7C')
    assert.equal(matching.at(-1)?.transfer,practice)
    assert.equal(matching.at(-1)?.delayed,practice)
    if (practice) assert.ok(watchPractice(r.watch!).some(o => o.transfer && o.note.includes('Corrected the ramp')))
    if (practice) {
      const early = structuredClone(r.watch!)
      early.current.beganAt--
      assert.ok(!watchPractice(early).some(item => item.delayed))
      early.current.beganAt++
      early.current.events[1].support = 'guided'
      assert.ok(!watchPractice(early).some(item => item.group === 'T7C' && (item.delayed || item.transfer)))
    }
    assert.deepEqual(r.echo,g.region.echo)
    assert.deepEqual(r.traffic?.seeds.messages,g.region.traffic?.seeds.messages)
    if (practice) assert.deepEqual(r.watch!.first?.map(e => e.at),steps.map(() => start))
    const raw = await encode({...g,region:r})
    assert.deepEqual((await decode(raw)).region,r)
  }
  const repeat:WatchAction[] = ['drill',{plan:{...plan,amps:3,minutes:1}},'checkPower',{measure:'installed'},
    {measure:'near'},{predict:'lower'},{measure:'far'},{repair:'antenna'},{measure:'installed'}]
  const checked = repeat.reduce((s,a) => standWatch(s,a,start+2*day),r)
  const sameFault = watchPractice(checked.watch!).filter(item => item.group === 'T7C').at(-1)!
  assert.equal(sameFault.delayed,true)
  assert.equal(sameFault.transfer,false)
  r.watch!.current.events.splice(8,1)
  await assert.rejects(encode({...g,region:r}))
})

test('a checkpoint reference guides a paused duty and leaves completed entries alone', () => {
  const game = afterEchoes()
  const paused = run(game.region,...ready,...contact,'leave')
  const consulted = consultReference({...game,region:paused},'T2C',start).region!
  assert.equal(consulted.watch!.open,false)
  assert.equal(paused.watch!.current.guided,false)
  const copy = run(consulted,'start',{draft:assignments.watch.priority},'copy')
  assert.deepEqual(copy.watch!.current.events.slice(0,-1),paused.watch!.current.events)
  assert.equal(copy.watch!.current.events.at(-1)?.support,'guided')
  assert.equal(copy.watch!.current.guided,false)
})

test('correcting a bad copy and hearing a hint are distinct from independent delivery', () => {
  const game = afterEchoes()
  assert.ok(!observations(game).some(o => o.group === 'T7C'))
  const r = run(game.region,...ready,...contact,{draft:'HOLD'},'copy')
  assert.equal(duty(r),'copy')
  const copy = run(r,{draft:assignments.watch.priority},'copy')
  assert.equal(copy.watch!.current.events.at(-1)?.support,'feedback')
  assert.ok(!watchPractice(copy.watch!).some(o => o.transfer))
  const open = run(copy,'hint',{call:'receipt'},rowan,{book:'Millcross'},'listen',id,{call:'open'},{call:'release'})
  assert.equal(duty(open),'hold')
  assert.equal(open.watch!.current.events.find(e => e.duty === 'receipt')?.support,'guided')
  const sent = run(open,{call:'hold'},{call:'relay'},{call:'close'})
  assert.equal(duty(sent),'ack')
  assert.equal(duty(run(sent,'leave','start','listen',{call:'ack'})),'release')
})

test('the priority log keeps the dropout even when Nia sends a clear repeat',async () => {
  const g = afterEchoes()
  const partial = run(g.region,...ready,...contact.slice(0,-1))
  const entry = partial.watch!.current.events.at(-1)!
  assert.match(entry.note,/HOLD CARTS \[unclear\]/)
  const saved = (await decode(await encode({...g,region:partial}))).region!
  const retuned = run(saved,nia,'clarify')
  assert.match(retuned.watch!.current.notice,/Listen on this channel/)
  assert.equal(retuned.watch!.current.missed,false)
  const recovered = run(retuned,'listen','clarify',{draft:'Hold carts north landing'},'copy')
  assert.equal(duty(recovered),'receipt')
  assert.equal(recovered.watch!.current.events.at(-1)?.support,'independent')
  const wrong = run(saved,rowan,'clarify',{draft:assignments.watch.priority},'copy')
  assert.equal(duty(wrong),'copy')
  assert.equal(wrong.watch!.current.rx?.recovery,undefined)
  const live = run(wrong,nia,'listen','clarify','copy')
  assert.equal(duty(live),'receipt')
  assert.deepEqual(live.watch!.current.events.at(-2),entry)
  assert.equal(live.watch!.current.rx?.recovery?.kind,'repeat')
  const guided = run(partial,'reveal',{draft:assignments.watch.priority},'copy')
  assert.equal(guided.watch!.current.events.at(-1)?.support,'guided')
  delete guided.watch!.current.rx!.recovery
  await assert.rejects(encode({...g,region:guided}))
})
