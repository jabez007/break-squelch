<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Clock, Headphones, NotebookPen } from '@lucide/vue'
import Readback from './Readback.vue'
import SignalStrip from './scene/SignalStrip.vue'
import RegionalRadio from './RegionalRadio.vue'
import WatchBench from './WatchBench.vue'
import { type Action, type Region } from './region.ts'
import { localTime, nextWindow, windowText } from './schedule.ts'
import { operators, stations } from './trafficContent.ts'
import { mhz } from './radio.ts'
import { supportLabels } from './learning.ts'
import { standWatch, type WatchAction } from './watch.ts'
import { assignments, netInvitation, destination, isCall, roster, type Call } from './watchContent.ts'
import { nextDuty } from './watchRecord.ts'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{change:[next:Region],checkpoint:[]}>()
const shift = computed(() => props.region.watch!.current)
const duty = computed(() => nextDuty(shift.value))
const invitation = computed(() => duty.value==='check' && shift.value.notice==='Riverbend · “'+netInvitation+'”')
const readback = computed(() => shift.value.events.at(-1)?.readback)
const job = computed(() => assignments[shift.value.scenario])
const call = computed(() => {
  const d = duty.value
  return d && isCall(d) ? d : undefined
})
const control = computed(() => shift.value.events.some(e => e.duty === 'receipt'))
const heading = ref<HTMLElement>()
const task = ref<HTMLElement>()
const incoming = ref(false)
const signed = computed(() => shift.value.events.every(e => e.support === 'independent'))
const prompts:Record<Call,string> = {
  check:'Riverbend runs the first round. Wait for Nia to invite check-ins.',
  receipt:'Accept custody of the priority copy. Nia needs your readback.',
  open:'Nia hands you control. Convene the Millcross round on the local channel.',
  hold:'Rowan requests the floor. Your priority copy is still waiting.',
  relay:'Millcross is standing by. The priority copy is still at Northlight.',
  ack:'Priority sent. The receipt column is empty.',
  release:'Rowan confirms the priority copy and asks to pass a report.',
  routine:'Millcross signs clear. Reach Nia with both the receipt and the routine report.',
  close:'Both stations have confirmed. Release the channel with Nia.',
}
async function act(action:WatchAction) {
  const before = duty.value
  const focused = document.activeElement
  const next = standWatch(props.region,action,Date.now())
  const current = next.watch!.current
  const clarified = current.rx?.recovery && !shift.value.rx?.recovery
  incoming.value = nextDuty(current)!==before || action==='listen' || !!clarified
  emit('change',next)
  await nextTick()
  incoming.value = false
  if (before !== duty.value || (focused && !focused.isConnected)) (task.value ?? heading.value)?.focus()
}
function radio(action:Action) {
  if (typeof action === 'object' && 'tune' in action) void act(action)
}
</script>

<template>
  <main class="wrap watch">
    <article>
      <div class="top">
        <div class="row">
          <span class="eyebrow"><Clock />{{ shift.scenario === 'watch' ? 'Northlight' : 'Training drill' }} · {{ control ? 'Shift 2 · Net control' : 'Shift 1 · Operator' }}</span>
          <span class="mono">{{ localTime(region.minute) }}</span>
        </div>
        <h1 ref="heading" tabindex="-1">Standing Watch</h1>
        <p v-if="duty && shift.scenario==='watch'">Ev left a note. “The pump crew needs a hand. You have the station. Nia has the first round, then the net is yours. Leave me the log.”</p>
        <p v-else-if="duty">Practice only. Check the standby kit before taking the net. The original shift log stays filed.</p>
        <div class="actions">
          <button @click="act('leave')">Back to station</button>
          <button @click="emit('checkpoint')">Technician checkpoint</button>
          <button v-if="duty && !call && duty!=='copy'" @click="act('hint')">Task hint · guided</button>
        </div>
      </div>
      <WatchBench v-if="duty==='power' || duty==='match'" :shift="shift" @act="act" />
      <RegionalRadio v-else-if="call || duty==='copy'" :region="region" @act="radio">
        <template #net>
          <section class="net">
            <h2 v-if="call" ref="task" tabindex="-1"><Headphones />{{ operators[roster[call].peer].name }} · {{ destination(call) }}</h2>
            <h2 v-else ref="task" tabindex="-1">Riverbend to Millcross · Priority</h2>
            <template v-if="readback">
              <SignalStrip :incoming="incoming" speaker="Rowan Hale" :phrases="[{text:readback}]" />
              <p class="mono">Northlight sent · {{ shift.draft }}</p>
            </template>
            <p v-else-if="call">{{ prompts[call] }}</p>
            <SignalStrip :incoming="incoming" v-if="invitation" speaker="Nia Serrano"
              :phrases="[{text:netInvitation,clip:'net'}]" />
            <Readback :incoming="incoming" v-if="duty==='copy'" priority speaker="Nia Serrano" :script="shift.scenario" :rx="shift.rx" :draft="shift.draft"
              @write="act({draft:$event})" @clarify="act('clarify')" @reveal="act('reveal')" @record="act('copy')" />
            <SignalStrip :incoming="incoming" v-if="call==='open'" speaker="Nia Serrano"
              :phrases="[{text:'Northlight, copy complete. Thanks for checking that.',clip:'niaAck'}]" />
            <p class="mono">Northlight · {{ localTime(region.minute) }}</p>
            <p v-if="call==='relay' || call==='receipt'" class="mono">{{ shift.draft }}</p>
            <p v-if="call==='routine'" class="mono">{{ job.routine }}</p>
            <div class="actions">
              <button v-for="name in stations" :key="name" @click="act({book:name})">
                Next {{ name }} · {{ localTime(nextWindow(name,region.minute)) }}
              </button>
            </div>
            <div class="actions">
              <button @click="act('listen')">Listen on channel</button>
              <button @click="act('yield')">Yield one minute</button>
              <button :aria-pressed="shift.identified" @click="act({identify:!shift.identified})">Include Northlight ID</button>
            </div>
            <div class="actions">
              <button v-if="call==='check' || call==='open'" @click="act({call:'check'})">{{ roster.check.label }}</button>
              <button v-if="call==='check' || call==='open'" @click="act({call:'open'})">{{ roster.open.label }}</button>
              <template v-else-if="readback">
                <button @click="act({call:'ack'})">Accept readback</button>
                <button @click="act('correct')">Correct location and request another readback</button>
              </template>
              <template v-else-if="call && ['hold','relay','ack','release'].includes(call)">
                <button v-for="c in (['release','hold','relay','ack'] as const)" :key="c" @click="act({call:c})">{{ roster[c].label }}</button>
              </template>
              <button v-else-if="call" @click="act({call})">{{ roster[call].label }}</button>
              <button v-if="control && call!=='close'" @click="act({call:'close'})">{{ roster.close.label }}</button>
              <button @click="act('hint')">Task hint · guided</button>
            </div>
            <p v-if="!invitation && !(duty==='copy' && shift.notice===shift.events.at(-1)?.note)" class="feedback" role="status">{{ shift.notice }}</p>
          </section>
        </template>
      </RegionalRadio>
      <div v-else-if="duty==='file'" class="instrument">
        <h2>Sign the operating log</h2>
        <p>Both reports are in the log. Select the time Millcross confirmed the priority copy.</p>
        <button v-for="e in shift.events.filter(e => ['relay','ack','routine'].includes(e.duty))" :key="e.duty"
          @click="act({file:e.minute})">File · {{ localTime(e.minute) }}</button>
      </div>
      <div v-else class="instrument">
        <h2 class="live">{{ shift.scenario==='watch' ? 'Watch complete' : 'Drill complete' }}</h2>
        <p v-if="shift.scenario==='watch'">Ev runs a finger down the log. “{{ signed ? 'You took both shifts on your own.' : 'You kept both stations in the loop.' }} I used to stay up for that last receipt. Tonight I can sleep.”</p>
        <p v-if="shift.scenario==='watch'">She opens the map past its usual fold.</p>
        <SignalStrip :incoming="incoming" v-if="shift.scenario==='watch'" kind="room" speaker="Ev Calder"
          :phrases="[{text:'I wonder who keeps watch beyond Ashwater Basin.',clip:'beyond'}]" />
        <p>Repeat with a standby kit now, or come back after a day for a spaced check. There is no deadline.</p>
        <button @click="act('drill')">Start another drill</button>
      </div>
      <p v-if="!call && duty!=='copy'" class="feedback" role="status">{{ shift.notice }}</p>
    </article>
    <aside>
      <section class="status">
        <h2>Watch card</h2>
        <p v-for="name in stations" :key="name">{{ name }} · {{ windowText(name) }}</p>
        <p>Use FM. Nia listens direct or via Alder. Rowan listens on simplex. Hold messages between windows. If a channel is busy, yield and listen again.</p>
        <p>Fictional exercise. Station names are tactical IDs here. US amateur operators generally send their assigned call sign at least every ten minutes and at the end of a communication.</p>
        <p>Millcross uses 146.520 MHz in this exercise. In the US this is the national simplex calling frequency. Do not run a net on a national calling channel.</p>
        <p>Hints and the field manual mark the current task guided.</p>
      </section>
      <section class="mission">
        <h2><NotebookPen /> Operating log</h2>
        <p v-if="!shift.events.length">No entries yet.</p>
        <div v-for="e in shift.events" :key="e.duty" class="entry">
          <span class="mono">{{ localTime(e.minute) }} {{ e.khz ? '· '+mhz(e.khz)+' MHz' : '' }}</span>
          <p>{{ e.note }}</p>
          <p v-if="e.readback">Rowan read back · {{ e.readback }}</p>
          <span class="live">{{ supportLabels[e.support] }}</span>
        </div>
      </section>
    </aside>
  </main>
</template>

<style scoped>
.top { padding:20px; border-bottom:1px solid var(--line); background:linear-gradient(115deg,#283b48,#19242e) }
.row { flex-wrap:wrap }
.actions,.status p,.mission p { margin-top:12px }
.net { display:grid; gap:10px; padding:16px; background:#101d26; border-left:3px solid var(--green) }
.plate { background:#091820; color:var(--green); padding:16px; font-size:17px }
input { display:block; width:100%; padding:12px; background:var(--sky); border:1px solid var(--line); font:16px var(--mono); color:white }
.feedback { padding:16px; margin:0 20px 20px; overflow-wrap:anywhere }
.feedback:empty { padding:0 }
.entry { border-top:1px solid var(--line); margin-top:16px; padding-top:10px }
.entry p { margin:3px 0 }
.entry .live { font-size:14px }
</style>
