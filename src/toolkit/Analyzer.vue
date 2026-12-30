<script setup lang="ts">
import { computed, ref } from 'vue'
import { sweep, type Aerial } from './instruments.ts'

const props = defineProps<{teach:boolean}>()
const emit = defineEmits<{miss:[],file:[]}>()
const target = props.teach ? 144 : 150
const alignment = props.teach ? 'horizontal' : 'vertical'
const cm = ref(props.teach ? 100 : 52)
const loss = ref(3)
const aerial = ref<Aerial>(props.teach?'dipole':'whip')
const angle = ref('vertical')
const answer = ref<number>()
const reason = ref('')
const notice = ref('')
const config = computed(()=>[aerial.value,cm.value,angle.value,loss.value].join(' · '))
const points = computed(()=>sweep(aerial.value,cm.value,loss.value,angle.value!==alignment))
const sample = computed(()=>points.value.find(p=>p.mhz===target)!)
const snapshot = ref('')
function measure() {
  const p = sample.value
  snapshot.value = config.value+' → '+p.swr.toFixed(2)+' SWR · '+p.delivered.toFixed(2)+' W delivered'
  notice.value = ''
}
function explain() {
  if (!snapshot.value.startsWith(config.value+' →')) return 'Sweep the current configuration before filing.'
  const closest = points.value.reduce((a,b)=>Math.abs(a.x)<Math.abs(b.x)?a:b)
  if (answer.value!==closest.mhz) return 'Compare the magnitude of X across the sweep.'
  if (closest.mhz!==target) return 'Resonance misses the target. Compare another length.'
  if (sample.value.relative < -1) return 'Too little signal reaches the other end. Check line loss and polarization.'
  if (reason.value!==(props.teach?'cross':'mask')) return 'Compare the two SWR columns, delivered power and relative signal as you change one setting.'
}
function file() {
  notice.value = explain() ?? ''
  if (notice.value) emit('miss')
  else emit('file')
}
</script>

<template>
  <p>{{ teach ? 'Ben sees a good match but little signal on a horizontal receiving antenna.' : 'Nia wants a portable setup for a vertical receiving antenna. The old cable makes the bridge look better.' }}
    Tune for a resonance sample at {{ target }} MHz. Keep the modeled signal within 1 dB of the ideal path.</p>
  <p class="mono">Isolated 1 W sweep · 50 Ω coax · no transmission or operating authorization</p>
  <div class="controls">
    <label>Radiator <select v-model="aerial" @change="cm=aerial==='whip'?52:100"><option value="whip">Quarter wave</option><option value="dipole">Half wave</option></select></label>
    <label>Length in cm <select v-model="cm"><option v-for="n in aerial==='whip'?[49,50,51,52,53,54]:[98,100,102,104,106,108]" :key="n" :value="n">{{ n }}</option></select></label>
    <label>Polarization <select v-model="angle"><option>vertical</option><option>horizontal</option></select></label>
    <label>Line loss at 150 MHz <select v-model="loss"><option v-for="n in [0.5,3,6]" :key="n" :value="n">{{ n }} dB</option></select></label>
  </div>
  <div class="display">
    <table>
      <caption>Live sweep · impedance at load in Ω, two SWR readings</caption>
      <thead><tr><th>MHz</th><th>R</th><th>X</th><th>Load</th><th>Shack</th></tr></thead>
      <tbody><tr v-for="p in points" :key="p.mhz" :class="{target:p.mhz===target}">
        <th>{{ p.mhz }}</th><td>{{ p.r }}</td><td>{{ p.x.toFixed(1) }}</td>
        <td>{{ p.loadSWR.toFixed(2) }}</td><td :style="{background:'linear-gradient(to right,#36535b '+Math.min(100,p.swr*25)+'%,transparent 0)'}">{{ p.swr.toFixed(2) }}</td>
      </tr></tbody>
    </table>
    <output>At {{ target }} MHz · {{ (sample.reflected*1000).toFixed(0) }} mW reflected at shack · {{ sample.delivered.toFixed(2) }} W delivered · relative signal {{ sample.relative.toFixed(1) }} dB</output>
  </div>
  <button @click="measure">Sweep line</button>
  <p v-if="snapshot" role="status">Saved comparison · radiator, cm, polarization, loss in dB · {{ snapshot }}</p>
  <label>Resonance sample in MHz <input v-model.number="answer" type="number"></label>
  <label>Explain the reading
    <select v-model="reason">
      <option disabled value="">Choose a note</option>
      <option value="cross">Crossed polarization costs signal without changing SWR</option>
      <option value="mask">Loss hides some reflected power on its return</option>
      <option value="wrong">Low shack SWR proves efficient radiation</option>
    </select>
  </label>
  <p>{{ teach?'Explain why rotating the antenna changes copy.':'Explain why a lossy cable can improve the shack reading.' }}</p>
  <button @click="file">File survey</button>
  <p class="feedback" role="status">{{ notice }}</p>
</template>

<style scoped>
table { width:100%; text-align:right; border-spacing:3px; font-size:clamp(12px,3.4vw,15px) }
caption { text-align:left; padding-bottom:10px }
.target { color:var(--gold) }
td { padding-right:3px }
</style>
