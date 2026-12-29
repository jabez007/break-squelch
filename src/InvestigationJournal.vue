<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Echo } from './echoRecord.ts'
import { claims, type Claim, type RecordId } from './investigation.ts'
import { tasks } from './echoPractice.ts'
import { curriculum } from './trafficPractice.ts'
import { localTime } from './schedule.ts'
import type { Step } from './echoes.ts'

const props = defineProps<{echo:Echo,editable?:boolean,notice?:string}>()
const emit = defineEmits<{act:[step:Step]}>()
const first = ref<RecordId>()
const second = ref<RecordId>()
const claim = ref<Claim>('storm')
const titles:Record<Claim,string> = {
  storm:'Storm damage',silence:'Total radio loss',recovery:'Recovery efforts',restored:'Services restored',
}
const chronology = computed(() => [...props.echo.conclusions].sort((a,b) =>
  Number(a.claim === 'recovery') - Number(b.claim === 'recovery')))
const labels = {feedback:'Feedback-assisted',guided:'Guided',independent:'Independent'}
function link() {
  if (first.value && second.value) emit('act',{claim:claim.value,links:[first.value,second.value]})
}
</script>

<template>
  <section class="journal">
    <h3>Local chronology · {{ chronology.length }}/2</h3>
    <p v-if="!chronology.length">Find two independent records for each conclusion. D0 is the day of the first disruption.</p>
    <section v-for="c in chronology" :key="c.claim" class="finding">
      <span class="eyebrow">Player conclusion · {{ localTime(c.minute) }}</span>
      <p>{{ c.text }}</p>
      <span class="mono">{{ c.links.map(id => echo.records.find(r => r.id === id)?.source).join(' + ') }}</span>
    </section>
    <p v-if="editable && !echo.records.some(r => r.id === 'clue.e08')">Use the packet bench at Bellweather to locate and file the missing dispatch before drawing conclusions.</p>
    <form v-else-if="editable" @submit.prevent="link">
      <label>Working claim
        <select v-model="claim"><option v-for="(text,id) in titles" :key="id" :value="id">{{ text }}</option></select>
      </label>
      <p>{{ claims[claim] }}</p>
      <label>First record<select v-model="first" required>
        <option :value="undefined" disabled>Select a source</option>
        <option v-for="r in echo.records" :key="r.id" :value="r.id">{{ r.source }}</option>
      </select></label>
      <label>Second record<select v-model="second" required>
        <option :value="undefined" disabled>Select a source</option>
        <option v-for="r in echo.records" :key="r.id" :value="r.id">{{ r.source }}</option>
      </select></label>
      <button class="primary">Compare sources</button>
      <p class="feedback" role="status">{{ notice }}</p>
    </form>
    <h3>Archive · {{ echo.records.length }} records</h3>
    <section v-for="r in echo.records" :key="r.id" class="slip">
      <strong>{{ r.source }}</strong>
      <div class="mono">{{ r.origin }} · Filed {{ localTime(r.minute) }}</div>
      <p>{{ r.text }}</p>
      <small>{{ r.limit }}</small>
    </section>
    <h3>Receiver practice · {{ curriculum }}</h3>
    <template v-for="(task,id) in { ...echo.skills, home:echo.home?.record }" :key="id">
      <section v-if="task?.success || task?.observation" class="finding">
        <strong class="live">{{ id === 'home' ? 'T7B' : tasks[id].group }} · {{ task.success ? labels[task.success.support] : 'Observation' }}</strong>
        <p>{{ id === 'home' ? 'Northlight check' : tasks[id].title }} · {{ task.success?.note ?? task.observation }}</p>
        <span v-if="task.success" class="mono">{{ localTime(task.success.minute) }}</span>
      </section>
    </template>
  </section>
</template>

<style scoped>
.journal,form,label { display:grid; gap:12px; min-width:0; grid-template-columns:minmax(0,1fr) }
.journal { overflow-wrap:anywhere }
label { gap:4px; color:#c6d2da }
select { width:100%; min-width:0; color:white }
.slip,.finding { padding:14px 18px; border-left:3px solid var(--green); background:#101d27 }
.slip { color:#282f2e; background:#e0dabf; border-left-color:#cb8740 }
.slip p,.finding p { margin:8px 0 }
.slip small { display:block; border-top:1px solid #b5b099; padding-top:7px }
</style>
