<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { Echo } from './echoRecord.ts'
import type { Region } from './region.ts'
import type { Entry } from './story.ts'
import { millMemory } from './encounters.ts'
import { notes, planText } from './remember.ts'
import { comparisons, provenance, relationship, timeline, type Claim, type RecordId } from './investigation.ts'
import { tasks } from './echoPractice.ts'
import { curriculum } from './trafficPractice.ts'
import { supportLabels } from './learning.ts'
import { localTime } from './schedule.ts'
import type { Step } from './echoes.ts'

const props = defineProps<{echo:Echo,region:Region,account?:Entry,editable?:boolean,notice?:string}>()
const emit = defineEmits<{act:[step:Step]}>()
const book = computed(()=>props.echo.book)
const rows = computed(()=>timeline(props.echo.records))
const first = ref<RecordId>()
const second = ref<RecordId>()
const claim = ref<Claim>('storm')
const titles:Record<Claim,string> = {
  storm:'Storm damage',silence:'Total radio loss',recovery:'Recovery efforts',restored:'Services restored',
}
const chronology = computed(() => [...props.echo.conclusions].sort((a,b) =>
  Number(a.claim === 'recovery') - Number(b.claim === 'recovery')))
const pair = computed(()=>[first.value,second.value].map(id=>props.echo.records.find(r=>r.id===id)))
const relation = computed(()=>first.value && second.value && relationship(first.value,second.value))
const message = ref('')
const saved = ref<HTMLElement>()
watch([first,second],()=>{ message.value = '' })
function mark() {
  if (!first.value || !second.value) return
  if (relation.value==='copy') {
    emit('act',{note:'copies'})
    message.value = 'Imani Bell · “We’ve made it harder to lose. Counting both sheets won’t make it more certain.”'
  } else {
    emit('act',{question:[first.value,second.value]})
    message.value = 'Question saved. The link remains open.'
  }
  nextTick(()=>saved.value?.focus())
}
function link() {
  if (first.value && second.value) emit('act',{claim:claim.value,links:[first.value,second.value]})
}
</script>

<template>
  <section class="journal">
    <h3>Local chronology</h3>
    <details v-if="rows.length" class="timeline" :open="!editable">
      <summary>Dates in the records</summary>
      <small>Intervals can overlap. D0 marks the disruption, not the day you visited.</small>
      <p v-for="([when,entry],i) in rows" :key="i"><strong>{{ when }}</strong> {{ entry }}</p>
    </details>
    <section v-if="account || region.neighbors?.memory" class="finding">
      <strong>Rowan Hale · Millcross · Historical dates uncertain</strong>
      <p v-if="account">Firsthand radio account · {{ localTime(account.minute) }} · {{ account.text }}</p>
      <p v-if="region.neighbors?.memory">In person · {{ localTime(region.neighbors.memory) }} · {{ millMemory }}</p>
    </section>
    <p v-if="book.lead">Question for Imani · {{ book.lead.id==='mill' ? 'Where did the requests go?' : book.lead.id==='network' ? 'Which services failed?' : book.lead.id==='records' ? 'Which records survived?' : 'What can we find here?' }}</p>
    <section v-if="book.blank?.id==='talk' || book.question || book.request || book.copies || book.reflection || book.plan" class="finding">
      <strong>My notes</strong>
      <p v-if="book.question">Open question · How are these connected? {{ book.question.links.map(id=>provenance[id]).join(' / ') }}</p>
      <p v-if="book.request">{{ notes.request }}</p>
      <p v-if="book.copies">{{ notes.copies }}</p>
      <p v-if="book.blank?.id==='talk'">Ev Calder · In person · {{ localTime(book.blank.minute) }} · Ev remembers unanswered calls after the pause. We don’t know what happened to those operators.</p>
      <p v-if="book.reflection">{{ notes.reflection }}</p>
      <p v-if="book.plan">Watch card filed {{ localTime(book.plan.minute) }}. {{ planText(region) }}</p>
    </section>
    <p v-if="!chronology.length">Find two independent records for each conclusion. D0 is the day of the first disruption.</p>
    <section v-for="c in chronology" :key="c.claim" class="finding">
      <span class="eyebrow">Player conclusion · {{ localTime(c.minute) }}</span>
      <p>{{ c.text }}</p>
      <span class="mono">{{ c.links.map(id => echo.records.find(r => r.id === id)?.source).join(' + ') }}</span>
    </section>
    <form v-if="editable && echo.records.length>=2" @submit.prevent="link">
      <h3>Comparison desk</h3>
      <label>First record<select v-model="first" required>
        <option :value="undefined" disabled>Select a source</option>
        <option v-for="r in echo.records" :key="r.id" :value="r.id">{{ r.source }}</option>
      </select></label>
      <label>Second record<select v-model="second" required>
        <option :value="undefined" disabled>Select a source</option>
        <option v-for="r in echo.records" :key="r.id" :value="r.id">{{ r.source }}</option>
      </select></label>
      <div class="spread">
        <template v-for="(r,i) in pair" :key="i">
          <section v-if="r" class="slip">
            <strong>{{ r.source }}</strong>
            <p>{{ r.text }}</p>
            <small>{{ provenance[r.id] }} · {{ r.limit }}</small>
          </section>
        </template>
      </div>
      <p v-if="relation" aria-live="polite">{{ comparisons[relation] }}</p>
      <button v-if="relation==='copy' && echo.view==='archive' && !book.copies" type="button" @click="mark">Two copies are not two witnesses · mark the carbon</button>
      <button v-if="relation==='unknown'" type="button" @click="mark">Keep this link open in my notes{{ book.question ? ' · replace open question' : '' }}</button>
      <p v-if="message" ref="saved" tabindex="-1" role="status" class="live">{{ message }}</p>
      <label>Working claim
        <select v-model="claim"><option v-for="(text,id) in titles" :key="id" :value="id">{{ text }}</option></select>
      </label>
      <button class="primary">Compare sources</button>
      <p class="feedback" role="status">{{ notice }}</p>
    </form>
    <h3>Archive · {{ echo.records.length }} records</h3>
    <section v-for="r in echo.records" :key="r.id" class="slip">
      <strong>{{ r.source }}</strong>
      <div class="mono">{{ provenance[r.id] }} · Filed {{ localTime(r.minute) }}</div>
      <p>{{ r.text }}</p>
      <small>{{ r.limit }}</small>
    </section>
    <h3>Receiver practice · {{ curriculum }}</h3>
    <template v-for="(task,id) in { ...echo.skills, home:echo.home?.record }" :key="id">
      <section v-if="task?.success || task?.observation" class="finding">
        <strong class="live">{{ id === 'home' ? 'T7B' : tasks[id].group }} · {{ task.success ? supportLabels[task.success.support] : 'Observation' }}</strong>
        <p>{{ id === 'home' ? 'Northlight check' : tasks[id].title }} · {{ task.success?.note ?? task.observation }}</p>
        <span v-if="task.success" class="mono">{{ localTime(task.success.minute) }}</span>
      </section>
    </template>
  </section>
</template>

<style scoped>
.spread { display:grid; gap:10px; grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr)) }
.timeline { border-left:2px solid #bd9250; padding-left:16px }
.timeline p { margin-top:10px }
.timeline strong { color:var(--gold); margin-right:8px }
.journal,form,label { display:grid; gap:12px; min-width:0; grid-template-columns:minmax(0,1fr) }
.journal { overflow-wrap:anywhere }
label { gap:4px; color:#c6d2da }
select { width:100%; min-width:0; color:white }
.slip,.finding { padding:14px 18px; border-left:3px solid var(--green); background:#101d27 }
.slip { color:#282f2e; background:#e0dabf; border-left-color:#cb8740 }
.slip p,.finding p { margin:8px 0 }
.slip small { display:block; border-top:1px solid #b5b099; padding-top:7px }
</style>
