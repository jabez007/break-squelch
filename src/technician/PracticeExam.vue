<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { edition, figure, paper, passing, result, type Exam } from './exam.ts'
import { groups, references, type Group } from './references.ts'
import t1 from './T1.jpg'
import t2 from './T2.jpg'
import t3 from './T3.jpg'

const figures:Record<string,{src:string,alt:string}> = {
  1:{src:t1,alt:'1 zigzag to the vertical bar of 2, a circle with two branches, one arrow out to ground. The other leads through 3, a loop in a dome, to 4, alternating long and short parallel lines.'},
  2:{src:t2,alt:'3 a raised blade between two contacts. 4 two coils separated by parallel lines. 6 straight and curved plates. 8 a triangle at a bar with two arrows pointing away. 9 a zigzag with a sliding tap.'},
  3:{src:t3,alt:'Two pairs of adjustable plates in series. 3 a tapped coil from their junction to ground. 4 a triangle with vertical stem at the output.'},
}
const props = defineProps<{exam?:Exam}>()
const emit = defineEmits<{change:[value:Exam],consult:[group:Group]}>()
const heading = ref<HTMLElement>()
const grade = computed(() => props.exam && result(props.exam))
const item = computed(() => props.exam && paper(props.exam.form)[props.exam.answers.length])
function diagram(text:string) {
  return figures[figure(text) ?? '']
}
function review(event:Event,id:string) {
  if ((event.currentTarget as HTMLDetailsElement).open) emit('consult',id.slice(0,3) as Group)
}
async function update(form:number,answers:number[]) {
  emit('change',{form,answers})
  await nextTick()
  heading.value?.focus()
}
</script>

<template>
  <section>
    <p class="mono">{{ edition }}</p>
    <p>Optional practice only. One question per group. {{ passing }} of {{ groups.length }} passes this form. A score grants no license and cannot predict your exam result.</p>
    <h3 ref="heading" tabindex="-1">{{ item && exam ? 'Question ' + (exam.answers.length + 1) + ' of 35 · ' + item.id : 'Practice exam' }}</h3>
    <template v-if="item && exam">
      <p>{{ item.text }}</p>
      <img v-if="diagram(item.text)" v-bind="diagram(item.text)">
      <div class="answers">
        <button v-for="(answer,i) in item.options" :key="item.id+i"
          @click="update(exam.form,[...exam.answers,i])">{{ 'ABCD'[i] }}. {{ answer }}</button>
      </div>
      <p>Choose an answer to advance. Close to pause. Review follows the last answer.</p>
    </template>
    <template v-else>
      <p v-if="grade" role="status">{{ grade.score }} / 35 · {{ grade.passed ? 'Practice pass' : 'Below practice threshold' }}</p>
      <button @click="update((exam?.form ?? 0)+1,[])">{{ grade ? 'Replace result with next form' : 'Start practice exam' }}</button>
      <p v-if="grade?.missed.length">Opening a correction counts as consulting its checkpoint reference.</p>
      <details v-for="q in grade?.missed" :key="q.id" @toggle="review($event,q.id)">
        <summary>{{ q.id }} · {{ q.text }}</summary>
        <img v-if="diagram(q.text)" v-bind="diagram(q.text)">
        <p>Correct answer · {{ q.options[q.answer] }} {{ q.rule }}</p>
        <p>{{ references[q.id.slice(0,3) as Group] }}</p>
      </details>
    </template>
  </section>
</template>

<style scoped>
img { width:100% }
.answers { display:grid; gap:8px }
.answers button { text-align:left; justify-content:start }
summary { cursor:pointer; padding-block:10px }
</style>
