<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { supportLabels } from '../learning.ts'
import { references } from './references.ts'
import { defaults, occupied, planResult, plans, reason, tryPlan, type Case, type Planning } from './privileges.ts'

const props = defineProps<{record:Planning}>()
const emit = defineEmits<{change:[record:Planning],back:[],references:[]}>()
const id = ref<Case>('phone')
const settings = ref({...props.record.phone?.attempt ?? defaults})
const span = computed(() => occupied(settings.value))
const support = computed(() => planResult(props.record,id.value))
const message = ref('')
watch(()=>props.record[id.value]?.guided,visible=>{
  if (visible) emit('references')
},{immediate:true})
function select(key:Case) {
  id.value = key
  settings.value = {...props.record[key]?.attempt ?? defaults}
  message.value = ''
}
function check() {
  const p = {...settings.value}
  message.value = reason(id.value,p) ?? 'The plan fits this exercise.'
  emit('change',tryPlan(props.record,id.value,p,Date.now()))
}
</script>

<template>
  <button @click="emit('back')">Return to checkpoint</button>
  <p>Plan a contact from a US land station. Assume a clear channel and a 10 W link. The displayed bandwidth is an estimate. No transmission or real authorization.</p>
  <div class="actions">
    <button v-for="key in (['phone','morse'] as const)" :key="key" :aria-pressed="id===key" @click="select(key)">{{ key==='phone' ? 'Voice plan' : 'Morse plan' }}</button>
  </div>
  <p>{{ plans[id].task }}</p>
  <label>Control operator<select v-model="settings.operator">
    <option :value="false">Passed exam, no grant yet</option>
    <option :value="true">Designated licensed Technician</option>
  </select></label>
  <label>Dial in kHz<select v-model="settings.khz">
    <option v-for="n in [7100,7125,28200,28400,28499]" :key="n" :value="n">{{ n }}</option>
  </select></label>
  <label>Emission<select v-model="settings.mode"><option>USB</option><option>CW</option></select></label>
  <p class="mono">Occupied · {{ span[0] }} to {{ span[1] }} kHz</p>
  <label>Peak envelope power<select v-model="settings.watts">
    <option :value="10">10 W</option><option :value="250">250 W</option>
  </select></label>
  <label>Station identification<select v-model="settings.id">
    <option value="name">Tactical name only</option>
    <option value="end">Assigned call at end only</option>
    <option value="both">Assigned call at 9 min and end</option>
  </select></label>
  <div class="actions">
    <button @click="check">Check operating plan</button>
    <button v-if="!support" @click="emit('change',tryPlan(record,id,'hint',Date.now()))">Plan hint</button>
  </div>
  <p role="status">{{ message }}</p>
  <p v-if="support">First successful plan · {{ supportLabels[support] }}</p>
  <p v-if="!support">The plan hint guides both unfinished plans.</p>
  <p v-if="record[id]?.guided">{{ references.T1B }} {{ references.T1F }}</p>
</template>

<style scoped>
label { display:grid; gap:4px; margin-bottom:12px }
select { min-width:0; width:100% }
</style>
