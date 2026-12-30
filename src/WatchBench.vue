<script setup lang="ts">
import { computed } from 'vue'
import type { WatchAction } from './watch.ts'
import { assignments } from './watchContent.ts'
import { nextDuty, type Shift } from './watchRecord.ts'
import { bridge, ports, type Plan } from './watchBench.ts'

const props = defineProps<{shift:Shift}>()
const emit = defineEmits<{act:[action:WatchAction]}>()
const job = computed(() => assignments[props.shift.scenario])
const plan = computed(() => props.shift.plan)
const line = computed(() => props.shift.line)
const labels = {installed:'Installed system',near:'Dummy load at bridge',far:'Dummy load beyond feeder'}
const choices = {
  isolated:{title:'Spare battery',options:[
    [false,'Keep the spare connected for backup'],[true,'Disconnect and quarantine the swollen spare'],
  ]},
  fuse:{title:'Fuse holder',options:[
    [true,'Remove the bypass and fit the specified 5 A fuse'],[false,'Leave the bypass for the low-power test'],
  ]},
  clear:{title:'Mast site',options:[
    [true,'Use the surveyed mast site clear of power lines'],[false,'Keep the proposed site and brace the mast'],
  ]},
  access:{title:'Public path',options:[
    [false,'Leave the path open with a warning sign'],[true,'Close the public path inside the exclusion area'],
  ]},
} as const
function change(plan:Partial<Plan>) {
  emit('act',{plan})
}
function value(e:Event) {
  return Number((e.target as HTMLSelectElement).value)
}
</script>

<template>
  <section class="instrument">
    <template v-if="nextDuty(shift)==='power'">
      <h2>Before you key up</h2>
      <p>The spare battery has bulged. A wire bridges the fuse holder. The proposed mast could fall onto a power line and the public path is open.</p>
      <div class="plate">
        <strong>Northlight · Watch kit</strong>
        <span>12 V DC · {{ job.load }} W load · 5 A fuse specified</span>
        <span>Surveyed site · restrict access · maximum {{ job.limit }}% transmit time per 10 min</span>
      </div>
      <fieldset v-for="(choice,key) in choices" :key="key">
        <legend>{{ choice.title }}</legend>
        <label v-for="[safe,label] in choice.options" :key="label">
          <input type="radio" :name="key" :checked="plan[key]===safe" @change="change({[key]:safe})">{{ label }}
        </label>
      </fieldset>
      <div class="actions">
        <label>Expected current
          <select :value="plan.amps" @change="change({amps:value($event) as Plan['amps']})">
            <option value="0">Select</option>
            <option v-for="n in [1,2,3]" :key="n" :value="n">{{ n }} A</option>
          </select>
        </label>
        <label>Transmit per 10 min
          <select :value="plan.minutes" @change="change({minutes:value($event) as Plan['minutes']})">
            <option v-for="n in [1,2,5]" :key="n" :value="n">{{ n }} min</option>
          </select>
        </label>
      </div>
      <button class="primary" @click="emit('act','checkPower')">Check station plan</button>
      <p class="mono">Fictional site approval for this exercise only. Actual RF exposure depends on frequency, power, antenna gain, distance, access and averaging time.</p>
    </template>
    <template v-else>
      <h2>Find the mismatch</h2>
      <p>The transmitter cut its output. Isolate the fault with a rated 50 Ω dummy load. The bridge disconnects power for each change and tests at 1 W.</p>
      <div class="plate">
        <strong>Bridge · 50 Ω line · antenna</strong>
        <span>Forward 1000 mW · ideal resistive loads</span>
        <span>1:1 means a match. More reflected power raises standing wave ratio (SWR).</span>
      </div>
      <template v-for="port in ports" :key="port">
        <fieldset v-if="port==='far' && !line.far">
          <legend>Predict the far load SWR compared with the installed system</legend>
          <div class="actions">
            <button v-for="predict in (['same','lower'] as const)" :key="predict" :aria-pressed="line.prediction===predict"
              @click="emit('act',{predict})">{{ predict === 'same' ? 'Same' : 'Lower' }}</button>
          </div>
        </fieldset>
        <div class="row">
          <button @click="emit('act',{measure:port})">{{ labels[port] }}</button>
          <span v-if="line[port]" class="mono">Before · {{ bridge(shift.scenario,port).swr }}:1 · {{ bridge(shift.scenario,port).reflected }} mW reflected</span>
        </div>
      </template>
      <div v-if="!line.repaired" class="actions">
        <button @click="emit('act',{repair:'antenna'})">Replace antenna</button>
        <button @click="emit('act',{repair:'feeder'})">Replace feeder</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.plate { display:grid; gap:6px; padding:16px; background:#0c1a20; color:var(--green); font:15px/1.5 var(--mono); border:1px solid #375563; border-radius:8px }
label { display:flex; gap:10px; align-items:center; flex-wrap:wrap }
fieldset label { flex-wrap:nowrap; min-height:44px; cursor:pointer }
input { flex:none; accent-color:var(--gold); width:22px; height:22px; margin:0 }
fieldset { border:1px solid var(--line); min-width:0 }
.row { flex-wrap:wrap }
</style>
