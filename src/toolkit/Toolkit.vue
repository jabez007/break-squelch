<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Wrench, Radio, Antenna } from '@lucide/vue'
import type { Region } from '../region.ts'
import { supportLabels } from '../learning.ts'
import { references } from '../technician/references.ts'
import Decision from './Decision.vue'
import { cards } from './cards.ts'
import { jobs, openJob, leaveShop, fileResult, work, latest } from './book.ts'
import LoadBank from './LoadBank.vue'
import Analyzer from './Analyzer.vue'
import Filter from './Filter.vue'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{change:[region:Region],checkpoint:[]}>()
const book = computed(()=>props.region.toolkit!)
const id = computed(()=>book.value.active!)
const task = computed(()=>jobs[id.value])
const track = computed(()=>book.value.log[id.value])
const result = computed(()=>latest(track.value))
const teaching = computed(()=>track.value.next==='teach')
const decision = computed(()=>cards[id.value]?.[track.value.next])
const heading = ref<HTMLElement>()
const request = ref('service')
const reset = ref(0)
const instruments = {bank:LoadBank,sweep:Analyzer,filter:Filter}
const groups = [
  ['1','US station desk'],['2','Operating'],['3','Paths'],['4','Equipment'],['5','Electrical'],
  ['6','Components'],['7','Repairs'],['8','Signals'],['9','Antennas'],['0','Safety'],
]
async function show(r:Region) {
  emit('change',r)
  await nextTick()
  heading.value?.focus()
}
function take(key:string) {
  return show(openJob(props.region,key,Date.now()))
}
function miss() {
  emit('change',work(props.region,'miss',Date.now()))
}
function file() {
  return show(fileResult(props.region,Date.now()))
}
</script>

<template>
  <main class="wrap shop">
    <article>
      <section class="instrument">
        <div class="row">
          <span class="eyebrow"><Wrench /> {{ region.view==='Quarry' ? 'Quarry' : 'Northlight' }} · Operator’s toolkit</span>
          <button @click="emit('change',leaveShop(region))">{{ region.view==='Quarry' ? 'Back to Quarry' : 'Back to station' }}</button>
        </div>
        <h1 ref="heading" tabindex="-1">{{ task?.title ?? 'Workshop desk' }}</h1>
        <div v-if="id==='shop'" class="paper">
          <p>Tomas Reed · “This practice bank can be wired two ways. Leave a test that Ben can repeat. We keep the stores work order at Quarry.”</p>
          <p>Choose a workshop loan or take a request on the club duty sheet. You can leave any job and come back to it.</p>
        </div>
        <template v-else-if="track.started!==undefined">
          <div class="row">
            <span class="mono">{{ teaching?'Teach a trainee':'Field work' }} · {{ task.group }}</span>
            <div class="actions">
              <button v-if="!decision" @click="reset++">Reset instrument</button>
              <button @click="emit('change',work(region,'hint',Date.now()))">Read bench note</button>
            </div>
          </div>
          <p v-if="track.help" class="feedback" role="status">
            {{ track.help==='guided' ? 'Guided practice.' : 'Check the method and try again. This attempt uses feedback.' }}
            {{ task.why }}
          </p>
          <Decision v-if="decision" :key="id+track.next" :id="id" :variant="track.next" @file="file" @miss="miss" />
          <component :is="instruments[id as keyof typeof instruments]" v-else :key="id+reset+track.next"
            :teach="teaching" @miss="miss" @file="file" />
        </template>
        <template v-else-if="result">
          <p class="live" role="status">Filed · {{ supportLabels[result.support] }}{{ result.transfer?' · Transfer':'' }}{{ result.delayed?' · Delayed retrieval':'' }}</p>
          <div class="paper">
            <template v-if="id==='bank'">
              <p>Tomas Reed · “Now the next shift can check it without me.”</p>
              <p>{{ teaching?'Series · R2 open · 20 mA · 120 mW':'Parallel · R1 open · 90 mA · 540 mW' }} at 6 V after repair.</p>
            </template>
            <p v-else-if="id==='sweep'">{{ teaching?'150 MHz · vertical':'144 MHz · horizontal' }} · resonance and delivered signal checked.</p>
            <p v-else-if="id==='filter'">{{ teaching?'USB speech · adjacent carrier rejected':'FM data · complete passband and verified checksum' }}</p>
            <p v-else>{{ cards[id][teaching?'field':'teach'][1] }}</p>
          </div>
          <p v-if="track.teach">{{ task.why }}</p>
          <p v-if="result.support!=='independent'" class="mono">To demonstrate this version independently, start it again at least 24 hours after filing.</p>
          <p v-if="!decision" class="mono">Each loan returns to its initial settings for the next operator. No parts leave the workshop.</p>
          <button class="primary" @click="take(id)">{{ teaching?'Help a trainee':'Repeat field work' }}</button>
        </template>
      </section>
    </article>
    <aside>
      <section class="mission orders">
        <h2>Workshop loans</h2>
        <p>Ev · “Quarry Exchange has better test gear than I do. Tomas sent a load bank with the tools. Take a look when you have time.”</p>
        <button @click="take('bank')"><Wrench /> {{ jobs.bank.title }}</button>
        <button @click="take('sweep')"><Antenna /> {{ jobs.sweep.title }}</button>
        <button @click="take('filter')"><Radio /> {{ jobs.filter.title }}</button>
        <p class="mono">Simulated bench only. Instruments reset on departure. Filed notes and help stay in your log.</p>
        <h2>Club duty sheet</h2>
        <label>Work request
          <select v-model="request">
            <optgroup v-for="[n,label] in groups" :key="n" :label="label">
              <option v-for="[key,card] in Object.entries(cards).filter(([,c])=>c.group[1]===n)" :key="key" :value="key">
                {{ card.title }}{{ book.log[key]?.field?' · filed':'' }}
              </option>
            </optgroup>
          </select>
        </label>
        <button @click="take(request)">Take request</button>
        <button @click="emit('checkpoint')">Technician checkpoint</button>
        <p v-if="track?.help==='guided'">{{ references[task.group] }}</p>
      </section>
    </aside>
  </main>
</template>

<style scoped>
.orders { gap:15px; flex:0 }
.orders h2 { margin:0 }
.shop h1 { margin:0 }
.shop :deep(.controls) { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr)); gap:12px }
.shop :deep(label) { display:grid; gap:6px; color:var(--muted); min-width:0 }
.shop :deep(select),.shop :deep(input) { min-width:0; width:100%; color:white; padding:10px; font-size:16px; border-radius:6px; border:1px solid #526271; background:#111c25; white-space:normal }
.shop :deep(.display) { background:#0c1b23; padding:14px; border:1px solid #3e575d; border-radius:8px; font:14px/1.6 var(--mono); color:var(--green) }
.shop :deep(.display svg) { width:100%; height:auto; max-height:165px }
.shop :deep(output) { display:block; margin-top:10px; color:var(--gold) }
.shop :deep(summary) { cursor:pointer; padding-block:12px }
.shop :deep(details p) { margin-block:10px }
</style>
