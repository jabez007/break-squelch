<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { closingIssue, finishRound, keepsakes, type RoundAction } from './closing.ts'
import type { Region } from './region.ts'
import { localTime, nextWindow, simplexOnly } from './schedule.ts'
import { busy } from './watch.ts'
import { dispatch } from './traffic.ts'
import RegionalRadio from './RegionalRadio.vue'
import SignalStrip from './scene/SignalStrip.vue'
import DeskMarks from './scene/DeskMarks.vue'
import WorldScene from './scene/WorldScene.vue'
import { places } from './scene/places.ts'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{change:[region:Region],leave:[]}>()
const round = computed(()=>props.region.closing)
const operating = computed(()=>round.value?.role==='operate')
const issue = computed(()=>closingIssue(props.region))
const next = computed(()=>nextWindow('Riverbend',props.region.minute))
const hidden = places.Northlight.points.map(p=>p.id)
const live = ref(false)
const tea = ref(false)
const question = ref<InstanceType<typeof SignalStrip>>()
const call = ref<HTMLButtonElement>()
const title = ref<HTMLElement>()
function focusTitle() {
  nextTick(()=>{ title.value?.focus(); title.value?.scrollIntoView({block:'start'}) })
}
onMounted(focusTitle)
function act(a:RoundAction) {
  const r = finishRound(props.region,a)
  if (r===props.region) return
  live.value = a==='copy'
  emit('change',r)
  if (a==='yield') nextTick(()=>call.value?.focus())
  else if (a!=='next') focusTitle()
}
const nia = [
  {clip:'close-next-round',text:'Riverbend checking in. Next watch is on the board.'},
  {clip:'close-thanks',text:'Northlight, I copy you. Thanks for taking the watch.'},
]
const ev = [
  {clip:'close-got-it',text:'They’ve got it.'},
  {clip:'close-cup',text:'[A cup settles on the desk.]'},
  {clip:'close-tea',text:'Tea?'},
]
</script>

<template>
  <main class="wrap ending">
    <h1 tabindex="-1" ref="title">The Basin Is Listening</h1>
    <WorldScene v-if="!round || round.exchange" place="Northlight" :minute="region.minute" :hidden="hidden" live>
      <template #layers><DeskMarks :region="region" /></template>
    </WorldScene>
    <section v-if="!round" class="moment">
      <p v-for="line in keepsakes(region)" :key="line">{{ line }}</p>
      <SignalStrip speaker="Ev Calder" kind="room" incoming :phrases="[{clip:'close-first-night',text:'You know, the first night you were here, I wasn’t sure that set would work again.'}]" />
      <p><strong>Ev</strong> · “There’s a check-in coming up. Want to take it, or shall we listen?”</p>
      <div class="actions">
        <button class="primary" @click="act('operate')">I’ll take it.</button>
        <button @click="act('listen')">Let’s listen.</button>
      </div>
    </section>
    <RegionalRadio v-else-if="!round.exchange" managed :region="region" @act="emit('change',dispatch(region,$event))">
      <section class="moment">
        <strong>{{ operating ? 'Call Nia at Riverbend · direct or via Alder when available' : 'Listen to Nia and the landing crew · Riverbend simplex' }}</strong>
        <p role="status">{{ localTime(region.minute) }} · {{ issue || (operating ? 'Channel clear for Northlight.' : 'Both sides audible. Leave the mic on its hook.') }}</p>
        <div class="actions">
          <button v-if="operating && busy(region)" @click="act('yield')">Yield one minute</button>
          <button ref="call" class="primary" :disabled="!!issue" @click="act('copy')">{{ operating ? 'Identify Northlight and check in' : 'Listen to the handoff' }}</button>
          <button @click="act('next')">Next Riverbend watch · {{ localTime(next) }}{{ simplexOnly(next) ? ' · simplex only' : '' }}</button>
          <button @click="act(operating ? 'listen' : 'operate')">{{ operating ? 'Listen instead' : 'Take the mic' }}</button>
        </div>
      </section>
    </RegionalRadio>
    <section v-else-if="round.answer" class="moment">
      <strong class="eyebrow">Technician campaign narrative complete</strong>
      <p v-if="round.answer==='stay'">Ev draws the other chair up beside yours. You leave the receiver on.</p>
      <p v-else-if="round.answer==='tomorrow'">Ev passes you the pencil. On the board, there’s room beside the next Riverbend watch.</p>
      <p v-else>Ev puts the kettle back on. This time she leaves you in the chair.</p>
      <p>The log stays open. The station is yours to use.</p>
    </section>
    <section v-else-if="!tea" class="moment">
      <p class="mono">{{ localTime(round.exchange.minute) }} · {{ round.exchange.rig.khz }} kHz</p>
      <p v-if="operating"><strong>You</strong> · “Riverbend, this is Northlight. Checking in for the next watch. Over.”</p>
      <SignalStrip speaker="Nia Serrano · Riverbend" :incoming="live" :rx="{level:round.exchange.level}" :phrases="operating ? nia : nia.slice(0,1)" />
      <p v-if="!operating"><strong>Landing crew</strong> · “Copy the next round. We’ll keep a set here.”</p>
      <button class="primary" @click="tea=true; focusTitle()">Turn to Ev</button>
    </section>
    <section v-else class="moment">
      <p>Ev reaches for the microphone, then stops. Her hand falls back to the desk.</p>
      <SignalStrip ref="question" speaker="Ev Calder" kind="room" :phrases="ev" incoming />
      <div v-if="question && !question.playing" class="actions">
        <button class="primary" @click="act('tea')">Make it two.</button>
        <button @click="act('stay')">I want to listen a little longer.</button>
        <button @click="act('tomorrow')">What’s on the board for tomorrow?</button>
      </div>
    </section>
    <button @click="emit('leave')">{{ !round ? 'Not yet' : 'Back to Northlight' }}</button>
  </main>
</template>

<style scoped>
.ending { max-width:980px; display:grid; grid-template-columns:minmax(0,1fr); gap:14px; padding-bottom:3rem }
.ending > * { min-width:0 }
.moment { display:grid; gap:12px; padding:18px; background:#172825; border-left:3px solid #d8a458 }
.moment p { margin:0 }
.moment button,.ending > button { min-height:44px }
.ending > button { justify-self:start }
</style>
