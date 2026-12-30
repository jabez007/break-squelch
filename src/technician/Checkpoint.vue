<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Game } from '../game.ts'
import { supportLabels } from '../learning.ts'
import { dueAt, nextDuty } from '../watchRecord.ts'
import { observations } from './readiness.ts'
import { tryPlan, type Planning } from './privileges.ts'
import { groups, references, type Group } from './references.ts'
import OperatingPlan from './OperatingPlan.vue'
import { edition } from './exam.ts'

const props = defineProps<{game:Game}>()
const emit = defineEmits<{exam:[],consult:[plans?:Planning],plan:[value:Planning],practice:[place:'watch'|'bench'|'archive'|'radio']}>()
const log = computed(() => observations(props.game))
const r = computed(() => props.game.region)
const review = computed(() => r.value?.watch && dueAt(r.value.watch))
const active = computed(() => r.value?.watch && nextDuty(r.value.watch.current))
const available = computed(() => r.value?.site === 'Northlight' && r.value.echo?.view === 'closed')
const selected = ref<Group>()
const planning = ref(false)
const filter = ref('')
const visible = computed(() => groups.filter(g => (g+' '+references[g]).toLowerCase().includes(filter.value.trim().toLowerCase())))
function status(g:Group) {
  const rows = log.value.filter(item => item.group === g)
  if (rows.some(item => item.support === 'independent')) return 'Independent example'
  if (rows.some(item => item.support)) return 'Practice without help'
  return rows.length ? 'Observed only' : 'No demonstration'
}
function choose(group:Group) {
  if (selected.value === group) selected.value = undefined
  else {
    selected.value = group
    if (['T1B','T1E','T1F'].includes(group)) {
      const now = Date.now()
      const records = tryPlan(props.game.plans ?? {},'phone','hint',now)
      emit('consult',tryPlan(records,'morse','hint',now))
    } else emit('consult')
  }
}
</script>

<template>
  <template v-if="planning">
    <button @click="planning=false">Return to checkpoint</button>
    <OperatingPlan :record="game.plans ?? {}" @change="emit('plan',$event)" />
  </template>
  <template v-else>
  <p class="mono">{{ edition }}</p>
  <p>These are examples of things you did, not proof of a whole skill group. A practice score never counts as station work. Neither grants a license.</p>
  <div class="actions">
    <button class="primary" @click="emit('exam')">Practice exam</button>
    <button @click="planning=true">US operating plan</button>
    <template v-if="available">
      <button @click="emit('practice','bench')">Practice supply</button>
      <button @click="emit('practice','radio')">Radio and traffic</button>
      <button @click="emit('practice','archive')">Archive instruments</button>
      <button v-if="r?.echo?.completedAt" @click="emit('practice','watch')">Watch and drills</button>
    </template>
  </div>
  <p v-if="!available">Return to the Northlight station after Bellweather for direct practice links.</p>
  <p v-if="review" class="live">{{ Date.now() >= review ? 'A spaced drill is available.' : 'Try a spaced drill after '+new Date(review).toLocaleString()+'.' }} Take as long as you need.</p>
  <h3>Evidence and field references</h3>
  <p>Select a group to see observations and a short US reference. Groups without independent examples need more practice. Some have reference material only.</p>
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
      <p v-for="(item,i) in log.filter(item => item.group===g)" :key="i">
        <strong class="live">{{ item.support ? supportLabels[item.support] : 'Exposure' }}{{ item.transfer ? ' · Transfer' : '' }}{{ item.delayed ? ' · Delayed retrieval' : '' }}</strong><br>
        {{ item.note }}
      </p>
    </template>
  </section>
  </template>
</template>

<style scoped>
.topic { width:100%; justify-content:space-between; margin-block:6px; font-size:15px; padding-inline:10px }
.topic strong { color:var(--green); font:16px var(--mono) }
input { width:100%; padding:12px; border:1px solid var(--line); background:var(--sky); color:white; font-size:16px }
</style>
