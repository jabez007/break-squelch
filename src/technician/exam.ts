import { z } from 'zod'
import { pool } from './pool.ts'
import { groups, type Group } from './references.ts'

export const edition = 'NCVEC Element 2 · July 2026 to June 2030 · February 19 errata'
export const passing = 26
export const examRecord = z.strictObject({
  form:z.int().positive(),
  answers:z.array(z.int().min(0).max(3)).max(groups.length),
})
export type Exam = z.infer<typeof examRecord>

export function questions(group:Group) {
  return pool.filter(q => q.id.startsWith(group))
}

// Each group rotates through every item before repeating. Keep option order for A/B references.
export function paper(form:number) {
  return groups.map((group,i) => {
    const items = questions(group)
    return items[(form - 1 + i * 7) % items.length]
  })
}

export function result(exam:Exam) {
  if (exam.answers.length !== groups.length) return
  const rows = paper(exam.form)
  const missed = rows.filter((q,i) => q.answer !== exam.answers[i])
  const score = rows.length - missed.length
  return {score,passed:score >= passing,missed}
}

export function figure(text:string) {
  return text.match(/figure T-(\d)/i)?.[1]
}
