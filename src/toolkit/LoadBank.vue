<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { indicator, loadBank, probe, transient, type Layout, type Mode, type Socket } from './instruments.ts'

const props = defineProps<{teach:boolean}>()
const emit = defineEmits<{miss:[],file:[]}>()
const fault = props.teach ? 'R1' : 'R2'
const layout = ref<Layout>(props.teach ? 'parallel' : 'series')
const voltage = ref(6)
const second = ref(200)
const on = ref(true)
const supply = ref<HTMLButtonElement>()
const mode = ref<Mode>('V')
const socket = ref<Socket>('R1')
const traced = ref(false)
const repaired = ref(false)
const reading = ref('')
const retested = ref(false)
const power = ref<number>()
const notice = ref('')
const bank = computed(()=>loadBank(voltage.value,second.value,layout.value,repaired.value ? undefined : fault))
const resistance = ref(100)
const ms = ref(1)
const forward = ref(false)
const drive = ref(0.05)
const limiter = ref(200)
watch([layout,voltage,second,on],()=>{
  retested.value = false
  reading.value = ''
  notice.value = ''
})
function measure() {
  reading.value = socket.value+' · '+probe(bank.value,on.value,mode.value,socket.value)
  notice.value = ''
  if (!on.value && mode.value==='Ω' && socket.value===fault) traced.value = true
  if (on.value && mode.value==='mA' && socket.value==='link' && repaired.value) retested.value = true
}
function reject(reason:string) {
  notice.value = reason
  emit('miss')
}
async function replace(part:string) {
  if (!traced.value || part!==fault) return reject('The spare stays in its tray. Find the open with an isolated resistance measurement.')
  repaired.value = true
  reading.value = ''
  notice.value = part+' replaced. Restore power and measure the total current.'
  await nextTick()
  supply.value?.focus()
}
function file() {
  if (!retested.value) return reject('Retest the repaired circuit at the current link with the supply connected.')
  if (layout.value!==(props.teach?'parallel':'series') || voltage.value!==6 || second.value!==200)
    return reject('Return the bank to the drawing and retest before filing.')
  if (power.value!==bank.value.mw) return reject('Recheck the power. Multiply the supply voltage by the measured milliamps.')
  emit('file')
}
</script>

<template>
  <div class="paper">
    <p v-if="teach">Ben Calderon · “I tried the same pair in parallel branches. One branch still works. How do I find the bad part?”</p>
    <p v-else>Tomas Reed · “Quarry Exchange has a tray of parts marked tested. Nobody wrote down the readings. This series load bank went dead. Find the open before we spend a spare.”</p>
    <p>Job drawing · 6 V DC, R1 100 Ω and R2 200 Ω in {{ teach?'parallel':'series' }}. Both resistors are rated for 1 W. Replace the open, retest total current and record total power.</p>
  </div>
  <div class="display">
    <svg viewBox="0 0 350 122" role="img" :aria-label="'Resistors in '+layout+' with a series current link and '+(on?'closed':'open')+' switch'">
      <g fill="none" stroke="currentColor" stroke-width="2">
        <path d="M24 52V25H63 M93 25H124 M24 62V101H324V25H300 M10 52H38 M17 62H31" />
        <path :d="on?'M63 25H93':'M63 25L89 10'" />
        <path d="M124 25h12l6 -8 10 16 10 -16 10 16 6 -8h24" />
        <path :d="layout==='series'?'M202 25H220':'M202 25H300 M124 25V62H220 M300 62V25'" />
        <path :transform="layout==='series'?'translate(0 0)':'translate(0 37)'" d="M220 25h8l6 -8 10 16 10 -16 10 16 6 -8H300" />
        <circle cx="174" cy="101" r="5" fill="currentColor" />
      </g>
      <g fill="currentColor" font-size="13"><text x="36" y="69">{{ voltage }} V</text><text x="136" y="48">R1</text>
        <text x="237" :y="layout==='series'?48:85">R2</text><text x="112" y="94">mA link</text></g>
    </svg>
    <p>{{ layout }} · R1 100 Ω · R2 {{ second }} Ω · {{ on?'live':'isolated' }}</p>
    <output>{{ reading || 'Meter ready' }}</output>
  </div>
  <div class="controls">
    <label>DC supply <select v-model="voltage"><option v-for="v in [3,6]" :key="v" :value="v">{{ v }} V</option></select></label>
    <label>Wiring <select v-model="layout"><option>series</option><option>parallel</option></select></label>
    <label>R2 setting <select v-model="second"><option v-for="r in [100,200]" :key="r" :value="r">{{ r }} Ω</option></select></label>
    <label>Meter function <select v-model="mode"><option>V</option><option>mA</option><option>Ω</option></select></label>
    <label>Probe points <select v-model="socket"><option>R1</option><option>R2</option><option value="link">Current link</option></select></label>
  </div>
  <p>Predict the current before testing. The fixture isolates each resistor for Ω and switches meter jacks automatically. Controls switch loads with power interrupted.</p>
  <div class="actions">
    <button ref="supply" @click="on=!on">{{ on?'Disconnect':'Connect' }} supply</button>
    <button class="primary" @click="measure">Measure</button>
    <template v-if="!repaired">
      <button v-for="p in ['R1','R2']" :key="p" :disabled="on" @click="replace(p)">Replace {{ p }}</button>
    </template>
  </div>
  <label>Total power in mW <input v-model.number="power" type="number" min="0"></label>
  <button @click="file">File repair</button>
  <p role="status" class="feedback">{{ notice }}</p>
  <details>
    <summary>Try a switching experiment</summary>
    <p>Apply a 6 V step to a resistor in series with either a discharged 100 µF capacitor or an unenergized 100 mH coil. If you double the resistance, which reading takes longer to reach 90% of its own final value?</p>
    <div class="controls">
      <label>Series resistance <select v-model="resistance"><option v-for="r in [100,200]" :key="r" :value="r">{{ r }} Ω</option></select></label>
      <label>Elapsed time <select v-model="ms"><option v-for="t in [0,1,5,10,20,100]" :key="t" :value="t">{{ t }} ms</option></select></label>
    </div>
    <output>Capacitor {{ transient('capacitor',resistance,ms) }} V · Coil {{ transient('coil',resistance,ms) }} mA</output>
    <p>The capacitor voltage takes longer to rise as R × C increases. The coil current approaches a lower limit sooner as L ÷ R falls.</p>
  </details>
  <details>
    <summary>Test the indicator driver</summary>
    <p>Protected 4 V source, limiter, LED and NPN transistor in series. Can you get 10 mA through the LED? Reverse it and compare. Then change the control current.</p>
    <div class="controls">
      <label>LED cathode <select v-model="forward"><option :value="false">Toward positive</option><option :value="true">Toward transistor</option></select></label>
      <label>Base current <select v-model="drive"><option v-for="n in [0,0.05,0.1,1]" :key="n" :value="n">{{ n }} mA</option></select></label>
      <label>Limiter <select v-model="limiter"><option v-for="r in [200,400]" :key="r" :value="r">{{ r }} Ω</option></select></label>
    </div>
    <output>LED current · {{ indicator(forward,drive,limiter) }} mA</output>
    <p>The transistor controls up to 100 times its base current. A forward LED drops about 2 V in this model. The resistor limits the remaining current.</p>
  </details>
</template>
