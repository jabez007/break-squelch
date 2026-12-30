import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pool } from '../src/technician/pool.ts'
import { groups } from '../src/technician/references.ts'
import { paper, result, figure } from '../src/technician/exam.ts'
import { observations } from '../src/technician/readiness.ts'
import { guidePlans, tryPlan, planResult, reason, type Settings } from '../src/technician/privileges.ts'
import { newGame } from '../src/game.ts'
import { encode, decode } from '../src/save.ts'

test('US planning tests the operator, power, ID and occupied bandwidth independently of the game rig',async () => {
  const phone:Settings = {operator:true,khz:28400,mode:'USB',watts:10,id:'both'}
  for (const bad of [{operator:false},{khz:28499},{khz:28200},{watts:250},{id:'end'},{mode:'CW'}] as const) {
    assert.ok(reason('phone',{...phone,...bad}))
  }
  const first = tryPlan({},'phone',phone,10)
  assert.equal(planResult(first,'phone'),'independent')
  assert.equal(tryPlan(first,'phone','hint',20),first)
  assert.equal(guidePlans(first,20).phone,first.phone)
  const morse:Settings = {...phone,khz:7100,mode:'CW'}
  assert.ok(reason('morse',{...morse,khz:7125}))
  const plans = tryPlan(first,'morse',morse,20)
  const game = {...newGame(),plans}
  assert.deepEqual(await decode(await encode(game)),game)
  assert.equal(observations(game).filter(o => o.transfer).length,1)
  const guided = tryPlan({},'phone','hint',1)
  const helped = tryPlan(tryPlan(guided,'phone',phone,10),'morse',morse,20)
  assert.equal(planResult(helped,'phone'),'guided')
  assert.equal(planResult(helped,'morse'),'guided')
  assert.ok(!observations({...game,plans:helped}).some(o => o.transfer))
})

test('the revised Element 2 bank covers all groups, figures and February corrections', () => {
  assert.equal(pool.length,409)
  assert.equal(new Set(pool.map(q => q.id)).size,409)
  for (const q of pool) {
    assert.match(q.id,/^T\d[A-F]\d\d$/)
    assert.equal(new Set(q.options).size,4)
    assert.ok(q.text && q.options.every(Boolean) && q.options[q.answer])
  }
  assert.deepEqual([...new Set(pool.map(q => figure(q.text)).filter(Boolean))].sort(),['1','2','3'])
  for (const [id,phrase] of Object.entries({
    T1C01:'currently issue new licenses',T5A05:'causes electron flow',
    T7A09:'SSB or CW-FM',T0A10:'unprotected battery',
  })) assert.ok(pool.find(q => q.id === id)?.text.includes(phrase))
  const forms = Array.from({length:14},(_,i) => paper(i+1))
  for (const form of forms) {
    assert.deepEqual(form.map(q => q.id.slice(0,3)),groups)
    assert.deepEqual(Array.from('1234567890',d => form.filter(q => q.id[1] === d).length),[6,3,3,2,4,4,4,4,2,3])
  }
  assert.equal(new Set(forms.flat()).size,409)
})

test('practice saves separately, with no result until all 35 answers and a cut at 26',async () => {
  const form = 2
  const answers = paper(form).map(q => q.answer)
  const game = {...newGame(),exam:{form,answers:answers.slice(0,34)}}
  assert.equal(result(game.exam),undefined)
  assert.deepEqual(await decode(await encode(game)),game)
  await assert.rejects(encode({...game,exam:{form,answers:[4]}}))
  for (const correct of [25,26,35]) {
    const grade = result({form,answers:answers.map((a,i) => i < correct ? a : (a+1)%4)})!
    assert.equal(grade.score,correct)
    assert.equal(grade.passed,correct >= 26)
  }
})
