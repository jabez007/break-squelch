<script setup lang="ts">
import { computed, ref } from 'vue'
import { location } from '../scene/places.ts'
import type { Game } from '../game.ts'
import { supportLabels } from '../learning.ts'
import { dueAt, nextDuty } from '../watchRecord.ts'
import { jobs, recommend, signed } from '../toolkit/book.ts'
import { observations } from './readiness.ts'
import { groups, references, type Group } from './references.ts'
import { edition } from './exam.ts'

const props = defineProps<{game:Game}>()
const emit = defineEmits<{exam:[],toolkit:[id:string,guided:boolean],consult:[group:Group],plan:[],practice:[place:'watch'|'bench'|'archive'|'radio']}>()
const log = computed(() => observations(props.game))
const r = computed(() => props.game.region)
const review = computed(() => r.value?.watch && dueAt(r.value.watch))
const active = computed(() => r.value?.watch && nextDuty(r.value.watch.current))
const away = computed(() => location(props.game)!=='Northlight')
const available = computed(() => !away.value && r.value?.echo?.view === 'closed')
const unlocked = computed(()=>available.value && r.value && signed(r.value))
const practice = computed(()=>recommend(r.value?.toolkit ?? {log:{}},Date.now()))
const selected = ref<Group>()
const filter = ref('')
const visible = computed(() => groups.filter(g => (g+' '+references[g]).toLowerCase().includes(filter.value.trim().toLowerCase())))
function status(g:Group) {
  const rows = log.value.filter(item => item.group === g)
  if (rows.some(item => item.support === 'independent')) return 'Independent example'
  if (rows.some(item => item.support)) return 'Practice with help'
  return rows.length ? 'Observed only' : 'No demonstration'
}
function choose(group:Group) {
  if (selected.value === group) selected.value = undefined
  else {
    selected.value = group
    emit('consult',group)
  }
}
</script>

<template>
  <p class="mono">{{ edition }}</p>
  <p>These are examples of things you did, not proof of a whole skill group. A practice score never counts as station work. Neither grants a license.</p>
  <div class="actions">
    <button class="primary" @click="emit('exam')">Practice exam</button>
    <button @click="emit('plan')">US operating plan</button>
    <template v-if="available">
      <button @click="emit('practice','bench')">Practice supply</button>
      <button @click="emit('practice','radio')">Radio and traffic</button>
      <button @click="emit('practice','archive')">Archive instruments</button>
      <button v-if="r?.echo?.completedAt" @click="emit('practice','watch')">Watch and drills</button>
    </template>
  </div>
  <p v-if="away">Return to Northlight first.</p>
  <p v-else-if="r?.echo?.view==='shack'">Close the investigation to use station practice links.</p>
  <p v-else-if="!available">Station practice links open at Northlight after Bellweather.</p>
  <p v-if="review" class="live">{{ Date.now() >= review ? 'A spaced drill is available.' : 'Try a spaced drill after '+new Date(review).toLocaleString()+'.' }} Take as long as you need.</p>
  <template v-if="unlocked">
    <h3>Toolkit practice</h3>
    <p>{{ practice.length }} activities still need an independent example in both settings or are ready for another try after 24 hours. Opening a group marks unfinished tasks in that group guided, including tasks started here.</p>
    <p>Select a topic below to find a specific request. The bench and duty sheet stay open after the watch.</p>
    <div class="actions">
      <button v-for="id in practice.slice(0,3)" :key="id" @click="emit('toolkit',id,selected===jobs[id].group)">Try · {{ jobs[id].title }}</button>
    </div>
  </template>
  <h3>Evidence and field references</h3>
  <p>Select a group to see observations and a short US reference. Groups without independent examples need more practice. A single example can leave other skills in that topic untested.</p>
  <p>Reading T1B, T1E or T1F marks unfinished US operating plans guided.</p>
  <p v-if="active">Using a reference marks the current watch task guided.</p>
  <label>Find a topic <input v-model="filter" type="search" placeholder="Try SWR, T8B or control"></label>
  <p v-if="!visible.length">No matching reference. Try a group code or a shorter term.</p>
  <section v-for="g in visible" :key="g">
    <button class="topic" :aria-expanded="selected===g" @click="choose(g)">
      <strong>{{ g }}</strong> {{ status(g) }}
    </button>
    <template v-if="selected===g">
      <p>{{ references[g] }}</p>
      <div v-if="unlocked" class="actions">
        <button v-for="id in practice.filter(id=>jobs[id].group===g)" :key="id" @click="emit('toolkit',id,true)">Practice · {{ jobs[id].title }}</button>
      </div>
      <p v-for="(item,i) in log.filter(item => item.group===g)" :key="i">
        <strong class="live">{{ item.support ? supportLabels[item.support] : 'Exposure' }}{{ item.transfer ? ' · Transfer' : '' }}{{ item.delayed ? ' · Delayed retrieval' : '' }}</strong><br>
        {{ item.note }}
      </p>
    </template>
  </section>
</template>

<style scoped>
.topic { width:100%; justify-content:space-between; margin-block:6px; font-size:15px; padding-inline:10px }
.topic strong { color:var(--green); font:16px var(--mono) }
input { width:100%; padding:12px; border:1px solid var(--line); background:var(--sky); color:white; font-size:16px }
</style>
