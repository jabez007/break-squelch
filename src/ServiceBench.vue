<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { bankCase, type Mode, type Socket } from './toolkit/instruments.ts'
import BankDrawing from './toolkit/BankDrawing.vue'
import { service, note, titles, type BenchAction, type Job } from './service.ts'
import { localTime } from './schedule.ts'
import type { Region } from './region.ts'

const props = defineProps<{region:Region,id:Job}>()
const emit = defineEmits<{change:[r:Region]}>()
const order = computed(()=>props.region.quarry![props.id]!)
const drawing = bankCase(props.id==='ben')
const mode = ref<Mode>('mA')
const socket = ref<Socket>('link')
const power = ref<number>()
const message = ref('')
const sheet = ref<HTMLElement>()
const meter = ref<HTMLButtonElement>()
const signed = ref<HTMLElement>()
const parts = ['R1','R2'] as const
async function act(a:BenchAction) {
  const before = document.activeElement
  const result = service(props.region,props.id,a)
  message.value = result.notice
  emit('change',result.region)
  await nextTick()
  if (signed.value) signed.value.focus()
  else if (!before?.isConnected) (meter.value ?? sheet.value)?.focus()
}
</script>

<template>
  <section ref="sheet" tabindex="-1" class="order" :aria-label="titles[id]">
    <h2>{{ titles[id] }}</h2>
    <p v-if="order.filed" ref="signed" tabindex="-1" class="live">Signed · {{ localTime(order.filed) }} · Supply isolated</p>
    <p v-else-if="id==='ben'">Ben · “Both tags said ‘bad load’. This one has two branches. Can we check what still draws current before we pull anything?”</p>
    <p v-else>Rowan’s slip · “Our test box draws nothing. We use it to check the six volt supply before we take it out to the scales. No rush. We’ve still got the balance.”</p>
    <div class="slip">
      <strong>Quarry · {{ id==='stores' ? 'M1 · Millcross' : 'B2 · shop spare' }} · {{ drawing.layout }}</strong>
      <p>6 V DC · R1 100 Ω · R2 200 Ω · 1 W each</p>
      <p v-if="order.suspect">First suspect · {{ order.suspect }}</p>
      <p>{{ note(id,order) }}</p>
      <p v-if="order.filed">Northlight tested and fitted. {{ id==='ben' ? 'Ben wrote the method.' : 'For Rowan at Millcross.' }} Bench load only. No supply or battery capacity test.</p>
    </div>
    <template v-if="order.filed">
      <template v-if="id==='ben'">
        <p>Ben · “With R1 out, the other branch still took {{ order.before }}. I’d have missed that if I’d gone straight to the parts drawer.”</p>
        <p>He pins his method beside the clock. “Measure the draw. Isolate each branch. After the repair, measure the whole thing again. A good reading today won’t tell us how long it’ll last.”</p>
        <p>Tomas · “Good. One of us ought to be able to get lunch without being indispensable.” He hands Ben the pencil.</p>
      </template>
      <p v-else>Tomas · “There. That’s something we can put our name on.”</p>
    </template>
    <template v-else-if="order.deferred">
      <p>Tomas · “You’ve left a place to pick up the job. I’ll keep it on the red tray.”</p>
      <button @click="act('resume')">Resume this order</button>
    </template>
    <template v-else>
      <div v-if="!order.suspect">
        <p>Which part would you check first? This is a hunch. Both parts need a reading.</p>
        <div class="actions"><button v-for="p in parts" :key="p" @click="act({suspect:p})">Pencil in {{ p }}</button></div>
      </div>
      <div v-else class="tools">
        <div class="meter">
          <BankDrawing :layout="drawing.layout" :on="order.on" :voltage="drawing.voltage" />
          <div class="row">
            <strong>{{ order.on ? '6 V connected' : 'Isolated' }}</strong>
            <button ref="meter" @click="act('switch')">{{ order.on ? 'Disconnect' : 'Connect' }} supply</button>
          </div>
          <div class="row">
            <label>Meter <select v-model="mode"><option>mA</option><option>Ω</option><option>V</option></select></label>
            <label>Test points <select v-model="socket"><option value="link">Current link</option><option>R1</option><option>R2</option></select></label>
            <button class="primary" @click="act({mode,socket})">Measure</button>
          </div>
          <output>{{ message || 'Meter ready · simulated 6 V bench' }}</output>
        </div>
        <div class="repair">
          <p v-if="!order.before">Read total mA at the link before disturbing the box.</p>
          <p v-else-if="!order.fitted">Disconnect for Ω. The test sockets isolate each resistor. Check both before fitting a matching spare.</p>
          <p v-else>Run the 6 V test again. Record total current at the link and enter the power.</p>
          <p v-if="id==='ben' && order.R1 && order.R2">Ben · “Same tag. Different break. {{ order.R2 }} on the part we changed last time.”</p>
          <div v-if="!order.fitted" class="actions">
            <button v-for="p in parts" :key="p" :disabled="order.on" @click="act({fit:p})">Fit {{ p }} · {{ p==='R1' ? 100 : 200 }} Ω</button>
          </div>
          <label v-else>Total power in mW <input v-model.number="power" min="0" type="number"></label>
          <button v-if="order.fitted" @click="act({file:power ?? 0})">Sign work order</button>
          <button @click="act('hint')">Ask Tomas for help · guided</button>
          <small v-if="order.help">{{ order.help==='guided' ? 'Guided repair' : 'Working with feedback' }}</small>
        </div>
      </div>
      <button @click="act('defer')">Isolate and leave unfinished</button>
    </template>
  </section>
</template>

<style scoped>
.order,.repair,.meter { display:grid; gap:12px; align-content:start; min-width:0 }
.slip { border-left:5px solid #996035; color:#31291b; padding:12px 18px; background:repeating-linear-gradient(#eddfbb 0 25px,#cabb98 25px 26px); line-height:26px }
.slip strong,.slip p { color:inherit; line-height:inherit }
.tools { display:grid; gap:18px; grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr)) }
.meter { color:#b8e7d7; background:#0b1b1b; border:1px solid #486261; padding:12px; border-radius:8px }
.meter .row { flex-wrap:wrap; gap:10px }
.meter svg { width:100%; height:auto; max-height:140px }
output { color:var(--green); font:600 16px/1.5 var(--mono) }
.order button { min-height:44px }
</style>
