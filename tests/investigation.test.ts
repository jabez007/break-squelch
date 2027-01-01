import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collect, compare, archiveEntry, recordId } from '../src/investigation.ts'

test('an archive copy shares its origin and cannot corroborate itself', () => {
  const original = collect('clue.e07',1500)
  const carbon = collect('copy.e07',1501)
  assert.equal(original.text,carbon.text)
  assert.notEqual(original.source,carbon.source)
  assert.match(compare('storm',original,carbon) ?? '',/same source/)
  assert.match(compare('storm',original,collect('clue.e06',1502)) ?? '',/interruption/)
  assert.equal(compare('storm',carbon,collect('clue.e09',1503)),null)
})

test('only supported, bounded conclusions can enter the chronology', () => {
  const bulletin = collect('clue.e08',1501)
  const inventory = collect('clue.e06',1500)
  assert.match(compare('restored',inventory,bulletin) ?? '',/unconfirmed/)
  assert.match(compare('silence',inventory,bulletin) ?? '',/working/)
  assert.match(compare('recovery',inventory,collect('clue.e07',1501)) ?? '',/coordination/)
  assert.equal(compare('recovery',bulletin,inventory),null)
})

test('Ev records the relay decision after the first days of disruption', () => {
  const log = collect('clue.e09',1500)
  assert.match(log.text,/D0 .*D[+]3 .*Month 2 .*relay/)
})

test('every archived text must match the identified source, including the carbon',()=>{
  for (const id of recordId.options) {
    const entry = collect(id,1500)
    assert.ok(archiveEntry.safeParse(entry).success)
    assert.equal(archiveEntry.safeParse({...entry,text:'Changed account'}).success,false,id)
  }
})
