<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { receive, reports } from './instruments.ts'

const props = defineProps<{teach:boolean}>()
const emit = defineEmits<{miss:[],file:[]}>()
const width = ref(props.teach?3:12)
const mode = ref<'FM'|'USB'>(props.teach?'USB':'FM')
const offset = ref(0)
const reason = ref('')
const notice = ref('')
const sample = computed(()=>receive(props.teach,mode.value,width.value,offset.value))
const last = shallowRef<ReturnType<typeof receive>>()
function file() {
  if (last.value!==sample.value || sample.value.outcome!=='copy') notice.value = 'Obtain a clear copy with the current settings first.'
  else if (reason.value!==(props.teach?'clip':'neighbor')) notice.value = 'Compare both filter edges with the wanted span and the nearby carrier.'
  else return emit('file')
  emit('miss')
}
</script>

<template>
  <p>{{ teach?'Ben needs a complete 1200 baud FM packet. His narrow speech filter loses data.':'Recover an upper sideband voice recording. A stronger neighbor buries the speech in a wide filter.' }}</p>
  <p>Set the detector and filter. Shift the receive passband without moving the transmitter. All offsets use the center of the occupied signal.</p>
  <div class="controls">
    <label>Detector <select v-model="mode"><option>FM</option><option>USB</option></select></label>
    <label>Filter width <select v-model="width"><option v-for="n in [0.5,3,12,20]" :key="n" :value="n">{{ n }} kHz</option></select></label>
    <label>Receive shift <select v-model="offset"><option v-for="n in [-2,0,2]" :key="n" :value="n">{{ n }} kHz</option></select></label>
  </div>
  <div class="display">
    <p>Wanted · {{ -sample.span/2 }} to +{{ sample.span/2 }} kHz</p>
    <p>Neighbor · +{{ sample.neighbor }} kHz</p>
    <p>Filter · {{ sample.low }} to {{ sample.high }} kHz</p>
    <output v-if="last===sample">{{ reports[sample.outcome] }}
      <template v-if="sample.frame"> · PUMP TEST OK · checksum {{ sample.frame.check }} / {{ sample.frame.expected }}</template>
      <template v-else-if="sample.outcome==='copy'"> · “Northlight, the landing is clear.”</template>
    </output>
  </div>
  <p class="mono">Recorded signals · rectangular filter model · packet checksum only, no modem</p>
  <button @click="last=sample; notice=''">Monitor</button>
  <label>Explain the copy
    <select v-model="reason">
      <option value="" disabled>Choose the fix</option>
      <option value="neighbor">Narrow to exclude the interfering signal</option>
      <option value="clip">Widen to pass all of the data signal</option>
      <option value="gain">Boost both signals to improve separation</option>
    </select>
  </label>
  <button @click="file">File reception</button>
  <p class="feedback" role="status">{{ notice }}</p>
</template>
