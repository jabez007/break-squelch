<script setup lang="ts">
import SignalStrip from './scene/SignalStrip.vue'
import { computed, ref, watch } from 'vue'
import { Radio, Satellite } from '@lucide/vue'
import type { Step } from './echoes.ts'
import type { Echo } from './echoRecord.ts'
import { center, pass, endOfPass, meter } from './echoRadio.ts'
import { bulletin } from './investigation.ts'
import { mhz } from './radio.ts'

const props = defineProps<{echo:Echo,satellite:boolean,notice:string}>()
const emit = defineEmits<{act:[step:Step]}>()
const rig = computed(() => props.echo.receiver)
const reading = computed(() => meter(rig.value))
const sample = computed(() => pass(props.echo.index))
const arc = Array.from({length:endOfPass+1},(_,i) => [20 + i*45,98 - pass(i).elevation*1.36])
const register = computed(() => props.echo.records.find(r => r.id === 'clue.e07'))
const fragment = computed(() => props.echo.records.find(r => r.id === 'clue.e08'))
const hunch = ref('')
const fresh = ref(false)
const question = ref('')
const reception = ref<'decode'|'listen'>()
watch(() => props.satellite,() => { reception.value = undefined })
function operate(step:Step) {
  fresh.value = step==='decode' && !register.value || step==='file' && !fragment.value
  reception.value = step === 'decode' || step === 'listen' ? step : undefined
  emit('act',step)
}
const restart = ref<HTMLButtonElement>()
function advance() {
  if (props.echo.index === endOfPass - 1) restart.value?.focus()
  operate('next')
}
function value(event:Event) {
  return Number((event.target as HTMLSelectElement).value)
}
</script>

<template>
  <template v-if="satellite">
    <h2><Satellite /> Training 6 · Recorded pass</h2>
    <p>Fictional pre-storm recording. Copy the beacon once as it approaches and once as it recedes. This exercise makes no live contact.</p>
    <section class="scope" role="status" aria-atomic="true">
      <div class="row mono">
        <span>Minute {{ echo.index }}/{{ endOfPass }}</span>
        <span>{{ sample.elevation }}° elevation · {{ sample.elevation > 0 ? 'In view' : 'Below horizon' }}</span>
      </div>
      <svg viewBox="0 0 400 126" aria-hidden="true">
        <path d="M20 98H380M200 10V102" stroke="#45616e" stroke-dasharray="5 4"/>
        <polyline :points="arc.map(p => p.join(',')).join(' ')" fill="none" stroke="currentColor"/>
        <circle :cx="arc[echo.index][0]" :cy="arc[echo.index][1]" r="6" fill="var(--gold)" />
        <text x="20" y="121">APPROACH</text><text x="380" y="121" text-anchor="end">DEPARTURE</text>
      </svg>
      <p class="mono">Range rate {{ sample.speed }} km/s · {{ sample.speed < 0 ? 'Approaching' : sample.speed > 0 ? 'Receding' : 'Closest approach' }}</p>
    </section>
    <p>The beacon transmits at {{ mhz(center) }} MHz. Doppler shifts the received frequency higher on approach and lower on departure. Tune within 2 kHz before the satellite sets.</p>
    <label>Downlink tuning
      <select :value="echo.khz" @change="operate({khz:value($event)})">
        <option v-for="delta in [10,5,0,-5,-10]" :key="delta" :value="center+delta">{{ mhz(center+delta) }} MHz · {{ delta }} kHz</option>
      </select>
    </label>
    <div class="actions">
      <button class="primary" @click="operate('listen')">Copy beacon</button>
      <button :disabled="echo.index === endOfPass" @click="advance">Advance one minute</button>
      <button ref="restart" @click="operate('reset')">Restart pass</button>
      <button v-if="sample.speed" @click="operate({help:sample.speed < 0 ? 'approach' : 'depart'})">Tuning hint</button>
    </div>
  </template>
  <template v-else>
    <h2><Radio /> Archive receiver</h2>
    <p>Imani kept a test pickup next to the power converter. Is the buzz on the recording or coming from the bench? Compare noise readings without losing the wanted signal.</p>
    <details v-if="!echo.skills.interference.success">
      <summary>Pencil in a hunch</summary>
      <label>What might change the noise?
        <select v-model="hunch">
          <option value="">Leave open</option>
          <option>Switch off the converter</option>
          <option>Move the pickup</option>
          <option>Reduce the input level</option>
        </select>
      </label>
    </details>
    <section class="scope mono">
      <div v-for="key in (['signal','noise'] as const)" :key="key" class="level">
        {{ key }} <meter min="-125" max="-80" :value="reading[key]" :aria-label="key"></meter> {{ reading[key] }} dBm
      </div>
      <p>Signal to noise · {{ reading.snr }} dB · Frame target 12 dB</p>
    </section>
    <div class="actions">
      <button :aria-pressed="rig.battery" @click="operate('battery')">Battery power</button>
      <button :aria-pressed="rig.remote" @click="operate('remote')">Move pickup away</button>
      <button :aria-pressed="rig.attenuator" @click="operate('attenuator')">20 dB attenuator</button>
      <button @click="operate('measure')">Measure levels</button>
    </div>
    <p class="mono">{{ rig.battery ? 'Converter off' : 'Converter on' }} · Pickup {{ rig.remote ? 'remote' : 'at bench' }} · Baseline {{ echo.baseline === undefined ? 'pending' : echo.baseline + ' dBm' }}</p>
    <p>Recording sleeve · Duty desk / 1200 baud. This shielded bench simulates packet reception. A one-byte check rejects damaged data. It cannot fill in missing words.</p>
    <label>Data rate
      <select :value="rig.baud" @change="operate({baud:value($event) === 300 ? 300 : 1200})">
        <option value="300">300 baud</option><option value="1200">1200 baud</option>
      </select>
    </label>
    <div class="actions">
      <button class="primary" @click="operate('decode')">Decode packet</button>
      <button @click="operate({help:'interference'})">Noise hint</button>
      <button @click="operate({help:'packet'})">Packet hint</button>
    </div>
  </template>
  <template v-if="!satellite && echo.view==='archive'">
    <h3>The Ghost in the Receiver</h3>
    <p v-if="echo.skills.interference.success">Imani · “That’s different. Write down what you changed while we can still reproduce it.”</p>
    <p v-else-if="echo.baseline!==undefined">Imani · “Can we put it back the way it was? I want to hear what changes.”</p>
    <p v-if="hunch">Your hunch · {{ hunch }}. Compare it with the measured result.</p>
    <p v-if="echo.skills.interference.success" class="live">{{ echo.skills.interference.success.note }}</p>
  </template>
  <div id="field-result" tabindex="-1" role="status" class="feedback">
    <SignalStrip v-if="notice && reception==='listen' && satellite" kind="archive" speaker="Training 6 · downlink"
      :phrases="[{text:notice}]" />
    <SignalStrip v-else-if="notice && reception==='decode' && !satellite" kind="archive" speaker="Duty desk · frame check"
      :phrases="[{text:notice}]" />
    <template v-else>{{ notice }}</template>
  </div>
  <template v-if="!satellite && echo.skills.packet.success">
    <SignalStrip v-if="register" kind="archive" speaker="Duty desk · decoded packet" :phrases="[{text:register.text}]" />
    <template v-if="echo.view === 'archive'">
      <h3>Bulletin 47 fragment · Receive only</h3>
      <p>The Next Bulletin · The slip begins and ends mid-sentence. Imani’s archive reading preserves the gaps.</p>
      <SignalStrip kind="archive" speaker="Bulletin 47 · Imani’s reading" :incoming="fresh && !fragment" :phrases="bulletin" />
      <p>Non-amateur emergency information · Folder dated D+11 to D+24</p>
      <template v-if="fragment">
        <p>Imani puts down her pencil.</p>
        <SignalStrip kind="room" speaker="Imani Bell" :incoming="fresh" :phrases="[{clip:'imani-confirm',text:'They didn’t say we’d been restored. They said they couldn’t confirm that we had.'}]" />
        <div class="actions">
          <button @click="question='The next one never reached this archive. I can’t tell you it was never sent.'">Did another bulletin come?</button>
          <button @click="question='I hope someone is. This slip can’t establish that.'">Is anyone still coordinating?</button>
          <button @click="question=fragment.limit">Check the folder label</button>
        </div>
        <p role="status">{{ question && 'Imani Bell · '+question }}</p>
      </template>
      <div class="actions">
        <template v-if="!fragment">
          <button @click="operate('file')">File as archive</button>
          <button @click="operate('live')">Log as live contact</button>
        </template>
        <button @click="operate('copy')">Inspect carbon copy of duty register</button>
      </div>
    </template>
    <p v-else-if="!fragment">The register points to a dispatch folder at Bellweather. Take the packet bench there to inspect it.</p>
  </template>
</template>

<style scoped>
.scope { background:#0a1820; color:var(--green); border:1px solid #405963; padding:16px; border-radius:7px }
.scope svg { width:100%; height:auto; display:block; max-height:195px; margin:10px 0 }
text { font:12px var(--mono); fill:#afc5cf }
.level { display:flex; align-items:center; gap:12px; margin-bottom:10px; text-transform:uppercase }
meter { flex:1; min-width:0; height:20px }
label { display:flex; align-items:center; flex-wrap:wrap; gap:12px }
blockquote { border-left:3px solid var(--gold); padding-left:16px; margin:0 }
</style>
