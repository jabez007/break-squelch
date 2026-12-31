<script setup lang="ts">
import { computed, inject, nextTick, onUnmounted, ref, shallowRef, watchEffect } from 'vue'
import { mixerKey } from './scene/audio.ts'
import { places } from './scene/places.ts'
import { Radio, Clock, Mic, Lightbulb } from '@lucide/vue'
import { assess, band, channels, initialRig, repeater, nextWatch, type Rig } from './network.ts'
import { online, type Action, type Region } from './region.ts'
import { mhz } from './radio.ts'
import { clockTime } from './schedule.ts'
import { appointment } from './home.ts'
import { followUps } from './traffic.ts'
import { explain } from './radioReport.ts'
import PathProfile from './PathProfile.vue'

const props = defineProps<{ region:Region }>()
const emit = defineEmits<{ act:[action:Action] }>()
const onWatch = computed(() => props.region.watch?.open)
const rig = computed(() => props.region.rig)
// Disclosure never tunes the rig. Keep controls once seen, including across site changes.
const revealed = defineModel<number>('revealed',{default:0})
watchEffect(() => {
  const r = props.region
  if (onWatch.value || r.completedAt || r.rig.offset || r.rig.tone) revealed.value = 3
  else if (r.rig.khz === repeater.output || r.controller.fixed || r.guided) revealed.value = Math.max(revealed.value,2)
  else if (r.last || r.prediction || r.site === 'Ridge' || r.rig.placement !== initialRig.placement ||
      r.rig.antenna !== initialRig.antenna || r.rig.watts !== initialRig.watts) revealed.value = Math.max(revealed.value,1)
})
const powerSeen = ref(false)
watchEffect(() => {
  if (revealed.value >= 2 || props.region.prediction || rig.value.antenna !== initialRig.antenna
      || rig.value.placement !== initialRig.placement || rig.value.watts !== initialRig.watts) powerSeen.value = true
})
const offset = ref<HTMLSelectElement>()
const tone = ref<HTMLSelectElement>()
async function showControls() {
  const firstNew = revealed.value < 2 ? offset : tone
  revealed.value = 3
  await nextTick()
  firstNew.value?.focus()
}
const signal = computed(() => assess(rig.value, props.region.site, props.region.minute, online(props.region)))
const audio = inject(mixerKey)!
const monitor = ref(false)
const silent = computed(() => audio.mix.muted || !audio.mix.Radio || audio.unavailable.value)
watchEffect(() => {
  const s = signal.value
  audio.receiverNoise.value = monitor.value && s.level >= rig.value.squelch ? .13 / Math.max(1,s.level) : 0
})
onUnmounted(() => { audio.receiverNoise.value = 0 })
// Traffic receipts also update the last call, sometimes in the same simulated minute.
const conversation = shallowRef<Region['last']>(null)
const checkIn = ref(false)
const early = ref(false)
const replies = computed(() => conversation.value === props.region.last ? followUps(props.region) : [])
async function makeCall() {
  const before = props.region.home?.checkIn
  emit('act','call')
  await nextTick()
  conversation.value = props.region.last
  checkIn.value = props.region.home?.checkIn !== before
  const last = conversation.value
  early.value = last?.site === 'Northlight' && last.reading.station === 'Millcross'
    && last.reading.reason === 'contact' && appointment(props.region).deferred
}
const next = computed(() => clockTime(nextWatch(signal.value,props.region.minute)))
const preview = computed(() => channels.map(channel =>
  assess({...rig.value, khz:channel.khz}, props.region.site, props.region.minute, online(props.region))))
const scale = (khz:number) => (khz - band.low) / (band.high - band.low) * 100 + '%'
const tune = (change:Partial<Rig>) => emit('act',{ tune:change })
function value(event: Event) {
  return (event.target as HTMLInputElement).value
}
</script>

<template>
  <section class="instrument">
    <div class="row face" :class="{shack:region.site==='Northlight'}" :style="{backgroundImage:'linear-gradient(90deg,#081318ec,var(--fade,#08131833 70%),#081318a6),url('+places[region.site].art+')'}">
      <h2><Radio /> VHF station</h2>
      <span class="mono">{{ places[region.site].name }}</span>
      <button :disabled="silent" :aria-pressed="monitor && !silent" @click="monitor=!monitor">Hiss</button>
      <button v-if="!onWatch" @click="emit('act','wait')"><Clock /> Next watch · {{ next }}</button>
    </div>
    <div class="receiver">
      <div class="row mono">
        <span>RX <strong>{{ mhz(rig.khz) }}</strong> MHz</span>
        <span>TX {{ mhz(rig.khz + rig.offset) }} MHz</span>
        <span class="level" :aria-label="'Signal ' + signal.level + ' of 9'">
          <i v-for="n in 9" :key="n" :class="{lit:n <= signal.level}"></i> {{ signal.level }}/9
        </span>
      </div>
      <div class="mono lamp" :class="{lit:signal.heard}">{{ signal.heard ? '● FM · '+signal.station+' readable' : signal.level ? '◌ Carrier · '+signal.reason : '○ No signal' }}</div>
      <div class="spectrum" aria-hidden="true">
        <i v-for="s in preview" :key="s.khz" :style="{left:scale(s.khz),height: 2 + 3*s.level + 'px'}"></i>
        <b :style="{left:scale(rig.khz)}"></b>
      </div>
      <input type="range" aria-label="Regional frequency" :aria-valuetext="mhz(rig.khz)+' MHz'"
        :min="band.low" :max="band.high" :step="band.step" :value="rig.khz" @input="tune({khz:Number(value($event))})">
      <div class="memories">
        <button v-for="c in channels" :key="c.khz" :aria-pressed="rig.khz === c.khz" @click="tune({khz:c.khz})">
          {{ c.via ? 'Alder output' : c.station }} <span class="mono">{{ mhz(c.khz) }}</span>
        </button>
      </div>
    </div>
    <div class="controls">
      <label>Mode<select :value="rig.mode" @change="tune({mode:value($event) as Rig['mode']})"><option>FM</option><option>AM</option></select></label>
      <label v-if="revealed >= 2">TX offset<select ref="offset" :value="rig.offset" @change="tune({offset:Number(value($event)) as Rig['offset']})">
        <option value="0">Simplex</option><option value="-600">−600 kHz</option><option value="600">+600 kHz</option>
      </select></label>
      <label v-if="revealed >= 3">Access tone<select ref="tone" :value="rig.tone" @change="tune({tone:Number(value($event)) as Rig['tone']})">
        <option value="0">Off</option><option value="88.5">88.5 Hz</option><option value="100">100 Hz</option>
      </select></label>
      <label>Squelch · {{ rig.squelch }}<input type="range" min="0" max="10" :value="rig.squelch" @input="tune({squelch:Number(value($event))})"></label>
    </div>
    <div v-if="!onWatch" class="row monitor">
      <p v-if="!revealed && signal.reason==='weak-rx'" aria-live="polite">The signal is weak. Make a call to check whether the station can hear you.</p>
      <p v-else aria-live="polite" :class="{live:signal.heard}">{{ signal.heard ? signal.station + ' · “Listening for calls. Over.”' : explain(signal) }}</p>
      <button class="primary" @click="makeCall"><Mic /> Make call</button>
    </div>
    <p v-if="!onWatch && region.last" class="response" :class="{live:region.last.reading.reason==='contact'}" role="status">
      <span class="mono">Last call · {{ clockTime(region.last.minute) }} · {{ mhz(region.last.rig.khz) }} MHz</span>
      {{ explain(region.last.reading) }}
    </p>
    <p v-if="early && conversation === region.last" role="status" class="response live">
      Rowan · “Good to hear you early. I’ll still listen for you on the round we planned.”
    </p>
    <p v-else-if="checkIn && conversation === region.last" role="status" class="response live">
      Rowan · {{ region.completedAt ? '“Copy, Northlight. I like hearing that set come up while the mill’s still quiet.”'
      : '“Morning, Northlight. I can hear you fine. Riverbend keeps dropping out on me. Could you try them?”' }}
      <template v-if="!region.completedAt">Ev taps the map. “Try Riverbend direct. Then take a look at that ridge.”</template>
    </p>
    <p v-else-if="!onWatch && region.site==='Northlight' && appointment(region).ready" class="response">
      Rowan’s morning round · Millcross, 146.520 FM, simplex. Select the channel and make a call.
    </p>
    <p v-for="reply in replies" :key="reply" class="response">{{ reply }}</p>
    <div v-if="revealed < 3" class="row">
      <span class="mono">{{ revealed === 0 ? 'Try the direct channel or inspect the rig.' : revealed === 1 ? 'Try the mast or change the antenna to see power settings. Select Alder output for offset.' : 'Set an offset to expose tone controls.' }}</span>
      <button @click="showControls">Show all controls</button>
    </div>
    <details v-if="revealed">
      <summary>Path estimate · terrain and signal</summary>
      <span class="mono">RX {{ signal.down.dbm.toFixed(1) }} · TX at {{ signal.up.b }} {{ signal.up.dbm.toFixed(1) }} dBm</span>
      <PathProfile :path="signal.up" />
      <p v-if="signal.remote" class="mono">Alder to Riverbend · {{ signal.remote.down.km.toFixed(1) }} km · {{ signal.remote.down.dbm.toFixed(1) }} dBm at Riverbend · {{ signal.remote.up.dbm.toFixed(1) }} dBm at Alder</p>
      <p class="explanation">Estimated on {{ mhz(signal.khz) }} MHz with the stations powered and tuned. Each receiver needs at least −100 dBm. A less negative number means a stronger signal.</p>
    </details>
    <div v-if="revealed" class="controls station">
      <label>Antenna<select :value="rig.antenna" @change="tune({antenna:value($event) as Rig['antenna']})">
        <option value="whip">Short whip</option><option value="vertical">Vertical</option><option value="beam">Riverbend beam</option>
      </select></label>
      <label>Placement<select :value="rig.placement" @change="tune({placement:value($event) as Rig['placement']})">
        <option value="low">{{ region.site === 'Ridge' ? 'Field · 2 m' : 'Indoors · 2 m' }}</option><option value="mast">Mast · 12 m</option>
      </select></label>
      <label v-if="powerSeen">TX power<select :value="rig.watts" @change="tune({watts:Number(value($event)) as Rig['watts']})">
        <option value="0.25">0.25 W</option><option value="1">1 W</option><option value="5">5 W</option>
      </select></label>
    </div>
    <slot />
    <slot name="net" />
    <div v-if="revealed && !onWatch && !region.prediction && region.site === 'Northlight' && rig.placement === 'low' && signal.active && !signal.via && rig.khz === signal.khz" class="experiment">
      <p>Before trying the mast, predict what the receiver will pick up. The meter will record both readings.</p>
      <div class="actions">
        <button @click="emit('act',{predict:'stronger'})">Stronger signal</button>
        <button @click="emit('act',{predict:'weaker'})">Weaker signal</button>
      </div>
    </div>
    <p v-else-if="!onWatch && region.prediction" id="mast-result" tabindex="-1" class="mono">Mast trial · Predicted {{ region.prediction.choice }} · {{ region.prediction.before.toFixed(1) }} dBm before · {{ region.prediction.after.toFixed(1) }} dBm after</p>
    <button v-if="revealed && !onWatch && !region.guided && !region.relay" class="quiet" @click="emit('act','guide')"><Lightbulb /> Show repeater hint · guided</button>
    <p v-if="!onWatch && region.guided" id="repeater-hint" tabindex="-1" class="feedback">Listen on the output. Subtract the output frequency from the input to find your transmit offset. Send the access tone shown on the plate.</p>
  </section>
</template>

<style scoped>
.face { background-size:cover; background-position:50% 49%; padding:16px; border-radius:6px; color:white; text-shadow:0 1px 3px #000 }
.lamp { color:#bed1d4; margin-top:6px }
.lamp.lit { color:var(--green) }
summary { color:var(--green); cursor:pointer; min-height:44px; padding-block:10px }
.controls:not(.station):has(label:nth-child(2):last-child) { grid-template-columns:repeat(2,minmax(0,1fr)) }
.receiver { background:#0a171e; color:var(--green); padding:14px 17px; border:1px solid #406365; border-radius:7px }
strong { font-size:clamp(24px,3vw,35px); font-weight:500 }
.level { display:flex; gap:3px; align-items:center }
.level i { height:15px; width:6px; background:#2b4247 }
.level i.lit { background:var(--green) }
.spectrum { position:relative; height:36px; background:repeating-linear-gradient(90deg,#34505c 0 1px,transparent 1px 5%); border-bottom:1px solid #466062; margin:6px 8px 0 }
.spectrum i,.spectrum b { position:absolute; bottom:0; width:2px; background:var(--gold) }
.spectrum i { width:12px; transform:translateX(-50%); background:var(--green); clip-path:polygon(0 100%,35% 22%,50% 0,65% 22%,100% 100%) }
.spectrum b { height:100% }
input { accent-color:var(--gold); margin:0; width:100%; min-width:0; cursor:pointer; height:32px }
.memories,.controls { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px }
.memories button { padding:6px; flex-wrap:wrap; gap:2px 9px; font-size:15px }
.controls:not(.station) { grid-template-columns:.8fr 1.1fr 1.1fr 1fr }
label { color:#c0cdd4; font-size:15px; display:grid; gap:5px; min-width:0 }
select { min-width:0; width:100%; padding:8px; color:white }
label input { height:44px }
.monitor { border-top:1px solid var(--line); padding-top:14px }
.monitor p { flex:1 1 210px }
.response,.experiment { border-left:3px solid var(--gold); padding:10px 15px; background:#111e28 }
.response span { display:block; color:var(--muted); margin-bottom:4px }
.explanation { color:#bdcbd3; font-size:16px }
.actions { margin-top:10px }
@media(min-width:681px){
  .face.shack {
    --fade:#081318 calc(100% - 360px),#08131833 calc(100% - 110px);
    padding-right:clamp(140px,22%,210px);
    background-size:100% 100%,auto 210%;
    background-position:center,right 6%;
    background-repeat:no-repeat;
    background-color:#081318;
  }
}
@media(max-width:680px){
  .controls:not(.station),.controls { grid-template-columns:repeat(2,minmax(0,1fr)) }
  .station label:first-child { grid-column:1/-1 }
  .memories { gap:5px }
  .memories button { padding:6px 2px; font-size:14px }
  .receiver { padding:10px }
}
</style>
