<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { localTime, nextWindow } from './schedule.ts'
import { assess, riverbend, repeater } from './network.ts'
import { explain } from './radioReport.ts'
import { online, type Region } from './region.ts'
import { signed } from './toolkit/book.ts'
import { notes, planText, verifiedRoute, type Inquiry } from './remember.ts'
import DialogueReplies from './DialogueReplies.vue'
import SignalStrip from './scene/SignalStrip.vue'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{act:[step:Inquiry|'log']}>()
const echo = computed(()=>props.region.echo!)
const book = computed(()=>echo.value.book)
const log = computed(()=>echo.value.records.find(r=>r.id==='clue.e09'))
const ledger = computed(()=>echo.value.records.find(r=>r.id==='clue.e06'))
const fallback = computed(()=>verifiedRoute(props.region))
const round = computed(()=>nextWindow('Riverbend',props.region.minute))
const tested = computed(()=>([
  {name:'Alder',khz:repeater.output,offset:-600,tone:repeater.tone},
  {name:'Simplex',khz:riverbend,offset:0,tone:0},
] as const).map(({name,khz,offset,tone})=>{
  const r = props.region
  const path = assess({...r.rig,khz,offset,tone,mode:'FM',squelch:0},'Northlight',round.value,online(r))
  return name+' · '+(path.reason==='contact' ? 'looks usable' : explain(path))
}))
const answers = [
  {id:'wait',label:'Full of things people were waiting for.',line:'I used to leave the last column for the answer.'},
  {id:'gaps',label:'There are still gaps in the records.',line:'I kept thinking I’d fill them in on the next round.'},
  {id:'doubt',label:'I can’t explain what happened yet.',line:'Neither can I. Hand me that pencil, would you?'},
] as const
const topics = [
  {id:'why',label:'What made you decide?',line:'I knew what we had left. I knew what we were using. I didn’t know when more would arrive.'},
  {id:'route',label:'Would another route have helped?',line:'Perhaps. Perhaps we’d have spent what we had left trying. I can’t go back and test it.'},
  {id:'change',label:'What can we do differently?',line:'More ways to make a contact. More people who know how to run the station. I know. I’m working on that second one.'},
] as const
type Scene = 'book'|'ask'|'invite'|'talk'|'aside'|'plan'|'later'|'chair'
const scene = ref<Scene>('book')
const panel = ref<HTMLElement>()
const line = ref('')
function show(next:Scene,text='') {
  scene.value = next
  line.value = text
  nextTick(()=>panel.value?.focus())
}
function discuss() {
  emit('act',{note:'talk'})
  show('talk')
}
function postpone() {
  emit('act',{note:'later'})
  show('later')
}
function plan() {
  emit('act',{note:'plan'})
  show('chair')
}
</script>

<template>
  <section ref="panel" class="column" tabindex="-1" aria-label="The Blank Column">
    <h2>The Blank Column</h2>
    <template v-if="scene==='book'">
      <p>Ev has turned an old log sideways to catch the light. The pencil rests across an empty column.</p>
      <button v-if="book.blank?.id==='talk'" @click="show('aside','I left the pencil there for you.')">Review the open log with Ev</button>
      <button v-else class="primary" @click="show('ask')">{{ book.blank ? 'Resume the conversation' : 'Sit beside Ev' }}</button>
    </template>
    <template v-else-if="scene==='ask'">
      <SignalStrip kind="room" speaker="Ev Calder" incoming :phrases="[{text:'How was Bellweather?',clip:'ev-visit'}]" />
      <DialogueReplies :replies="answers" @choose="(_,text)=>show('invite',text)" />
    </template>
    <template v-else-if="scene==='invite'">
      <SignalStrip kind="room" speaker="Ev Calder" incoming :phrases="[{text:'I’ve got one of those blank columns too.',clip:'ev-blank'}]" />
      <p>Ev · “{{ line }} You can read this page.”</p>
      <template v-if="log">
        <blockquote>{{ log.text }}</blockquote>
        <button @click="discuss">Ask about the relay entry</button>
      </template>
      <button v-else @click="emit('act','log')">Accept the open log</button>
    </template>
    <template v-else-if="scene==='talk' || scene==='aside'">
      <SignalStrip v-if="scene==='talk'" kind="room" speaker="Ev Calder" incoming :phrases="[
        {text:'We had enough power for some things. Not everything.',clip:'ev-power'},
        {text:'I stopped running the relay for a while to save the battery.',clip:'ev-relay'},
        {text:'After that there were calls I couldn’t answer. Some I never heard again.',clip:'ev-calls'}]" />
      <p v-else role="status">Ev Calder · “{{ line }}”</p>
      <DialogueReplies :replies="topics" @choose="(_,text)=>show('aside',text)" />
      <details v-if="ledger && log">
        <summary>Compare Ev’s log with Quarry’s ledger</summary>
        <p>{{ log.source }} · {{ log.text }}</p>
        <p>{{ ledger.source }} · {{ ledger.text }}</p>
        <p v-if="book.reflection" id="field-reflect" tabindex="-1" role="status">{{ notes.reflection }} Ev · “That’s all the book says. Thank you for leaving it there.”</p>
        <button v-else @click="emit('act',{note:'reflect'})">Note the shared call and leave the outcome open</button>
      </details>
      <button @click="show('plan')">Prepare the next round</button>
    </template>
    <template v-else-if="scene==='plan'">
      <p>Next Riverbend watch · {{ localTime(round) }}</p>
      <p>Estimates from Northlight with FM and open squelch · {{ tested.join(' / ') }}</p>
      <p v-if="fallback">Two-way simplex verified from {{ fallback.site }} · {{ localTime(fallback.minute) }}. Conditions can change.</p>
      <p v-else>No direct contact on file. Leave the test open until you’ve checked the route together.</p>
      <p v-if="region.neighbors?.limit">Nia’s card also records a weak signal from {{ region.neighbors.limit.site }} · {{ localTime(region.neighbors.limit.minute) }}.</p>
      <button @click="plan">{{ fallback ? 'Pencil in the verified route' : 'Mark fallback test pending' }}</button>
    </template>
    <template v-else-if="scene==='chair'">
      <p>Ev closes the book and leaves it on your side of the desk.</p>
      <SignalStrip v-if="!signed(region)" kind="room" speaker="Ev Calder" incoming :phrases="[{text:'I could use a night when somebody else has the chair.',clip:'ev-chair'}]" />
      <p v-else>Ev · “You take the first call again. I’ll put the kettle on.”</p>
    </template>
    <p v-else role="status">Ev · “All right. The book will still be here.”</p>
    <button v-if="book.plan && scene==='book'" @click="show('plan')">Prepare the next round</button>
    <p v-if="book.plan" class="live">Watch card · {{ planText(region) }}</p>
    <button v-if="scene==='later' || scene==='chair'" @click="show('book')">Back to the open book</button>
    <button v-else class="quiet" @click="postpone">Leave this for another time</button>
  </section>
</template>

<style scoped>
.column { display:grid; gap:14px; padding:18px; background:linear-gradient(125deg,#362d23,#192024); border-left:3px solid #c38c48 }
.column details p { margin:10px 0 }
.column h2 { color:#edd1a0 }
</style>
