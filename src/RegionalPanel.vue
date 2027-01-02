<script setup lang="ts">
import { status as boxStatus } from './quarry.ts'
import ClosingRound from './ClosingRound.vue'
import QuarryScene from './QuarryScene.vue'
import { computed, nextTick, ref, watchPostEffect } from 'vue'
import { Check, Map, MapPin, RadioTower, Truck, Wrench } from '@lucide/vue'
import { online, ridgeMinutes, type Region } from './region.ts'
import { dispatch, stationStatus, type Operation } from './traffic.ts'
import { frequencies, stations, type RequestId } from './trafficContent.ts'
import Toolkit from './toolkit/Toolkit.vue'
import { signed, openShop } from './toolkit/book.ts'
import WatchPanel from './WatchPanel.vue'
import { standWatch } from './watch.ts'
import type { Entry } from './story.ts'
import { planText } from './remember.ts'
import EchoPanel from './EchoPanel.vue'
import { exchangeTime } from './echoRecord.ts'
import { journey, type Step } from './echoes.ts'
import TrafficPanel from './TrafficPanel.vue'
import { localTime, nextWindow, simplexWindowText, windowText } from './schedule.ts'
import { repeater } from './network.ts'
import { mhz } from './radio.ts'
import BenchPanel from './BenchPanel.vue'
import ControllerPanel from './ControllerPanel.vue'
import { appointment, dayPart, nextMorning, reasons, reviewAvailable, watchNote } from './home.ts'
import { stationNote } from './mornings.ts'
import WorkBoard from './WorkBoard.vue'
import DeskMarks from './scene/DeskMarks.vue'
import WorldScene from './scene/WorldScene.vue'
import type { Target } from './scene/places.ts'
import SettlementRadio from './SettlementRadio.vue'
import SettlementScene from './SettlementScene.vue'
import { town } from './settlementRecord.ts'
import { settle, type Destination } from './neighbors.ts'
import RegionalRadio from './RegionalRadio.vue'

const props = defineProps<{ region:Region,account?:Entry }>()
const emit = defineEmits<{ change:[next:Region], open:[title:string], checkpoint:[] }>()
const board = ref<InstanceType<typeof WorkBoard>>()
const schedule = computed(() => appointment(props.region))
const identity = computed(() => props.region.home?.identity)
const title = ref<HTMLElement>()
const scene = ref<InstanceType<typeof WorldScene>>()
const instrument = computed(() => props.region.view === 'radio' ? 'radio' : 'bench')
const notes = ref<HTMLElement>()
const reading = ref(false)
async function showNotes() {
  reading.value = true
  await nextTick()
  jump(notes.value)
}
function closeNotes() {
  reading.value = false
  jump(title.value)
}
function leaveView() {
  if (reading.value) closeNotes()
  else if (!room.value) explore()
}
const firstBriefing = ref(false)
const desk = ref<InstanceType<typeof TrafficPanel>>()
const selected = ref<RequestId>(props.region.traffic?.seeds.accepted || props.region.traffic?.gate?.messages[0]?.ack ? 'seeds' : 'gate')
const home = computed(() => props.region.site === 'Northlight')
// Resume an in-progress instrument. Travel always lands in the painting.
const ending = ref(false)
const room = ref(props.region.view === 'shack' || !props.region.last && props.region.view === 'radio' && !props.region.controller.fixed)
const revealed = ref(0)
const inspection = ref('')
const highlight = computed<Target>(() => {
  if (home.value && signed(props.region)) return 'log'
  if (home.value && props.region.echo?.completedAt && !props.region.watch) return 'ev'
  if (home.value) return props.region.trial && !props.region.controller.fixed ? 'exit' : 'radio'
  if (props.region.relay && online(props.region)) return 'exit'
  return online(props.region) ? 'radio' : 'bench'
})
const arrival = computed(() => {
  if (inspection.value) return inspection.value
  if (!home.value && props.region.relay && online(props.region))
    return 'Riverbend answered through Alder. The downhill trail leads back to Northlight.'
  if (!home.value && props.region.controller.fixed && !online(props.region))
    return 'The new return strap is in place. The controller is switched off.'
  if (!home.value) return online(props.region)
    ? 'The relay holds. On the case beside the trail, the portable set is ready for a call.'
    : 'Wind tugs at the tower stays. The relay is silent. '+(props.region.home?.meter ? 'Your bench meter is in the pack.' : 'Borrow the meter in the cabinet.')
  return stationNote(props.region)
})
// A due review can still be hidden by an instrument or the work board.
// A restored game mounts a fresh panel. Only the acknowledged review is saved.
const arrivalLine = ref<HTMLElement>()
const reviewShown = ref(false)
watchPostEffect(() => {
  if (!arrivalLine.value || !home.value || inspection.value || board.value?.visible) return
  if (reviewAvailable(props.region)) reviewShown.value = true
})
function explore() {
  const target = instrument.value
  reading.value = false
  if (home.value) emit('change',dispatch(props.region,'shack'))
  inspection.value = ''
  room.value = true
  nextTick(() => scene.value?.returnFocus(target))
}
async function trafficDesk() {
  await act('radio')
  desk.value?.focus()
}
const documents = { log:'Handwritten log', storage:'Storage cabinet', manual:'Field manual', map:'Basin map' }
function speakAfterWatch(r:Region) {
  const answer = r.closing?.answer
  if (answer) {
    const reply = {
      tea:'I used to let the kettle go cold on watch. It’s good to have a second cup to pour.',
      stay:'Slide that chair over a bit. I’d like to listen too.',
      tomorrow:'Leave me a space on the board tomorrow. I can take a turn while you’re out.',
    }
    inspection.value = 'Ev · “'+reply[answer]+'”'
    return
  }
  inspection.value = ''
  if (!reviewAvailable(r) || r.home?.reviewed) ending.value = true
}
function inspect(target:Target) {
  if (target === 'log' && signed(props.region)) {
    inspection.value = ''
    return emit('open','Logbook')
  }
  if (target in documents) return emit('open',documents[target as keyof typeof documents])
  switch (target) {
    case 'board': return board.value?.show()
    case 'rest': return act('rest')
    case 'exit': return act('travel')
    case 'bench': return act('workbench')
    case 'radio': return act('radio')
    case 'ev':
      if (signed(props.region)) return speakAfterWatch(props.region)
      if (props.region.echo?.completedAt) return jump(handover.value)
      if (exchangeTime(props.region)) return investigate('open')
      inspection.value = 'Ev · “The old plate lists two frequencies. We kept a copy in the route notes.”'
      break
    case 'tower':
      inspection.value = 'The feed line is still secured to the mast. Its jacket looks intact. A visual check alone can’t tell you if the relay has power.'
      break
    case 'path':
      revealed.value = Math.max(revealed.value,1)
      inspection.value = 'From up here you can see both sides of the ridge. Try the portable rig and compare the path estimate with Northlight.'
      break
    case 'plate':
      revealed.value = Math.max(revealed.value,2)
      inspection.value = 'Alder · Output '+mhz(repeater.output)+' MHz · Input '+mhz(repeater.input)+' MHz · CTCSS '+repeater.tone+' Hz'
  }
}
function showInstrument() {
  ending.value = false
  room.value = false
}
const handover = ref<HTMLElement>()
function takeWatch(guided = false) {
  const now = Date.now()
  const shift = standWatch(props.region,'start',now)
  return watchChange(guided ? standWatch(shift,'hint',now) : shift)
}
async function travel(to:Destination) {
  const next = settle(props.region,to)
  if (next === props.region) return
  ending.value = false
  room.value = true
  inspection.value = ''
  emit('change',next)
  await nextTick()
  jump(document.querySelector<HTMLElement>('.world h2') ?? title.value)
}
defineExpose({travel,reviewShown, depot:() => act('depot'), depart:() => act('travel'), showInstrument})
const tasks = computed(() => [
  { name:'Try Riverbend direct', done:!!props.region.trial, optional:true },
  { name:'Restore the ridge relay', done:props.region.controller.fixed && (online(props.region) || !!props.region.relay) },
  { name:'Reach Riverbend via Alder', done:!!props.region.relay },
  { name:'Return to Northlight', done:!!props.region.completedAt },
])
const current = computed(() => {
  if (props.region.completedAt) return 'Open station'
  if (props.region.relay) return 'Return to Northlight'
  if (!home.value && !online(props.region)) return 'Restore the ridge relay'
  return tasks.value.find(task => !task.done)?.name
})
function jump(element?:HTMLElement) {
  element?.focus()
  element?.scrollIntoView({block:'start'})
}
async function shopChange(r:Region) {
  const moved = !!r.toolkit?.active !== !!props.region.toolkit?.active
  emit('change',r)
  if (!moved) return
  await nextTick()
  if (r.toolkit?.active) document.querySelector<HTMLElement>('.shop h1')?.focus()
  else if (r.view==='Quarry') jump(document.querySelector<HTMLElement>('.world h2') ?? undefined)
  else title.value?.focus()
}

async function watchChange(r:Region) {
  const moved = r.watch?.open !== props.region.watch?.open
  if (moved && !r.watch?.open && signed(r)) {
    r = dispatch(r,'shack')
    room.value = true
    inspection.value = ''
  }
  emit('change',r)
  if (!moved) return
  await nextTick()
  if (r.watch?.open) document.querySelector<HTMLElement>('.watch h1')?.focus()
  else title.value?.focus()
}

async function investigate(step:Step) {
  if (step === 'return' || step === 'close') {
    room.value = true
    inspection.value = ''
  }
  firstBriefing.value = step==='open' && !props.region.echo
  const next = journey(props.region,step)
  emit('change',next.echo?.view === 'closed' ? dispatch(next,'shack') : next)
  await nextTick()
  firstBriefing.value = false
  if (step === 'open') document.querySelector<HTMLElement>('.field h1')?.focus()
  if (step === 'close' || step === 'return') title.value?.focus()
}
async function act(action:Operation) {
  const focused = document.activeElement
  const next = dispatch(props.region,action)
  const wasRoom = room.value
  if (action === 'rest' || action === 'join' || action === 'postpone') inspection.value = ''
  if (action === 'radio' || action === 'workbench') room.value = false
  if (action === 'travel' || action === 'depot' || action === 'shack') {
    room.value = true
    inspection.value = ''
  }
  const moved = wasRoom !== room.value || (!room.value && next.view !== props.region.view)
    || action === 'depot' || action === 'shack' || next.site !== props.region.site
  const resultId = next.prediction !== props.region.prediction ? 'mast-result'
    : next.guided !== props.region.guided ? 'repeater-hint' : null
  emit('change',next)
  await nextTick()
  if (resultId && !moved) {
    const result = document.getElementById(resultId)
    result?.focus({preventScroll:true})
    result?.scrollIntoView({block:'nearest'})
  } else if (moved || (focused && !focused.isConnected && document.activeElement === document.body)) {
    reading.value = false
    jump(title.value)
  }
}
</script>

<template>
  <SettlementScene v-if="town(region)" :key="region.view" :region="region"
    @change="emit('change',$event)" @map="emit('open','Basin map')" @travel="travel" />
  <main v-else-if="region.view==='depot'" class="wrap exploring">
    <WorldScene place="Depot" :minute="region.minute" :hidden="['mic']" highlight="tester"
      @use="$event==='exit' ? act('shack') : inspection='The tester still lights. A loop of wire holds the replacement lead away from the hinge.'">
      <template #name><h2 ref="title" tabindex="-1">Larch Depot</h2></template>
    </WorldScene>
    <section class="station-bar"><p role="status">{{ inspection || 'The hook where you found the microphone is empty. The tool case is still here.' }}</p></section>
  </main>
  <Toolkit v-else-if="region.toolkit?.active" :region="region" @change="shopChange" @checkpoint="emit('checkpoint')" />
  <QuarryScene v-else-if="region.view==='Quarry'" :region="region" @map="emit('open','Basin map')" @travel="travel" @change="shopChange" />
  <WatchPanel v-else-if="region.watch?.open" :region="region" @change="watchChange" @checkpoint="emit('checkpoint')" />
  <EchoPanel :region="region" :account="account" :briefing="firstBriefing" v-else-if="region.echo && region.echo.view !== 'closed'" :echo="region.echo" :minute="region.minute" @act="investigate" />
  <ClosingRound v-else-if="ending && home" :region="region" @change="emit('change',$event)" @leave="ending=false; explore()" />
  <main v-else class="wrap regional habitat" @keydown.esc="leaveView" :class="[{exploring:room},region.site,dayPart(region.minute)]">
    <article>
      <WorldScene ref="scene" :approach="room ? undefined : instrument" :key="region.site" :place="home ? 'Northlight' : 'Ridge'" :minute="region.minute"
        :signed="signed(region)" :settled="home" :rest-label="'Rest until '+localTime(nextMorning(region.minute))"
        :exit-label="(home ? 'Trailhead to Alder Ridge' : 'Downhill trail to Northlight')+' · '+ridgeMinutes+' min'"
        :highlight="highlight" :live="home || online(region)" @use="inspect">
        <template v-if="home" #layers><DeskMarks :region="region" /></template>
        <span class="mono" aria-live="polite">{{ dayPart(region.minute) }} · {{ localTime(region.minute) }}</span>
        <template #name><h2 ref="title" tabindex="-1">{{ home ? 'Northlight Shack' : 'Alder Ridge' }}</h2></template>
      </WorldScene>
      <WorkBoard v-if="home && room" ref="board" :region="region" @act="act" @traffic="selected=$event; trafficDesk()" />
      <div v-if="!room" class="return-strip">
        <button @click="explore">← Look around</button>
        <h2 ref="title" tabindex="-1"><MapPin /> {{ home ? 'Northlight Shack' : 'Alder Ridge' }}</h2>
        <span class="mono">{{ localTime(region.minute) }}</span>
        <button @click="showNotes">Route &amp; plate</button>
      </div>
      <RegionalRadio v-if="!room && region.view === 'radio'" v-model:revealed="revealed" :region="region" @act="act">
        <SettlementRadio v-if="region.neighbors" :region="region" @change="emit('change',$event)" />
        <TrafficPanel v-if="region.completedAt" ref="desk" v-model="selected" :region="region"
          @act="emit('change',dispatch(region,$event))" @controls="jump(title)" />
      </RegionalRadio>
      <ControllerPanel v-else-if="!room && region.view === 'repair'" :controller="region.controller" @act="act" />
      <template v-else-if="!room">
        <BenchPanel :bench="region.lab" @operate="act({lab:$event})" @done="act('radio')" />
        <section class="speech">
          <h2>Practice supply</h2>
          <p>This bench is separate from the live station. Change the load or start a fresh repair.</p>
          <div class="actions"><button @click="act('reset-lab')">Reset practice circuit</button></div>
        </section>
      </template>
      <section class="station-bar">
        <template v-if="room">
          <div class="eyebrow">{{ identity?.name || (home ? 'Northlight' : 'Alder Ridge') }} · {{ current }} · {{ online(region) ? 'Relay online' : 'Relay offline' }}</div>
          <span v-if="home && region.relay" class="sr">Riverbend contact logged via Alder · {{ localTime(region.relay.minute) }}</span>
          <p ref="arrivalLine" aria-live="polite">{{ arrival }}</p>
          <p v-if="home && region.quarry?.stores">{{ boxStatus(region) }}</p>
          <p v-if="home" class="slate">
            <button @click="board?.show()">View schedule &amp; operator page</button>
            <span role="status">{{ schedule.ready ? 'Rowan on watch now' : 'Rowan · '+localTime(schedule.at) }}</span>
            <span v-if="identity?.reason">{{ reasons[identity.reason] }}</span>
          </p>
        </template>
        <button v-if="home && room && region.echo?.visited && !region.watch"
          @click="investigate('open')">
          The Blank Column ·
          <template v-if="region.echo.book.plan">Review watch plan</template>
          <template v-else>{{ region.echo.book.blank ? 'Return to Ev’s log' : 'Open Ev’s notebook' }}</template>
        </button>
        <section v-if="home && region.echo?.completedAt && (!room || !signed(region))" ref="handover" tabindex="-1" class="handover">
          <p v-if="!room && !region.watch">{{ watchNote(region) }}</p>
          <template v-if="!region.watch">
            <p v-if="region.echo.book.plan">Watch card · {{ planText(region) }}</p>
            <p v-else>Nia’s next round · {{ localTime(nextWindow('Riverbend',region.minute)) }}.</p>
            <p>Check the supply and feed line first. If the relay is quiet, try simplex or wait for another round.</p>
            <button @click="takeWatch(true)">Ask Ev for a guided safety check</button>
          </template>
          <p v-else-if="!signed(region)">Ev’s pencil is still tucked into the unfinished watch card.</p>
          <button v-else-if="!room" @click="emit('open','Logbook')">Read your signed log</button>
        </section>
        <div class="actions">
          <button v-if="!room" :aria-pressed="region.view === 'radio'" @click="act('radio')"><RadioTower /> Radio</button>
          <button v-if="!room" :aria-pressed="region.view !== 'radio'" @click="act('workbench')"><Wrench /> {{ home ? 'Workbench' : 'Controller' }}</button>
          <button v-if="region.completedAt && (room || region.view === 'radio')" :class="{primary:!region.echo}" @click="trafficDesk">
            <RadioTower /> Traffic desk
          </button>
          <button v-if="home && region.echo?.completedAt" :class="{primary:!signed(region)}" @click="takeWatch()">
            {{ region.watch ? 'Reopen Standing Watch' : 'Standing Watch' }}
          </button>
          <template v-if="home && signed(region)">
            <span v-if="region.closing?.answer">The Basin Is Listening · Technician story complete</span>
            <button v-else class="primary" @click="ending=true">{{ region.closing ? 'Resume' : 'Join' }} The Basin Is Listening</button>
          </template>
          <button v-if="home && signed(region)" @click="emit('open','Basin map')">Quarry Exchange · Plan a visit</button>
          <button v-if="home && signed(region)" class="primary" @click="shopChange(openShop(region))"><Wrench /> Operator’s toolkit</button>
          <button v-if="home && region.echo?.completedAt" @click="emit('checkpoint')">Technician checkpoint</button>
          <button v-if="home && exchangeTime(region)" @click="investigate('open')">
            <Map /> {{ region.echo ? 'Reopen investigation' : 'Talk to Ev · Echoes of Yesterday' }}
          </button>
          <button :key="region.site" @click="act('travel')"><Truck /> {{ home ? 'Ride to Alder Ridge' : 'Return to Northlight' }} · {{ ridgeMinutes }} min</button>
        </div>
        <p v-if="home && region.echo?.completedAt" class="live">Chronology filed. The receiver kit and training pass are available in the investigation.</p>
        <div class="tools">
          <span v-if="region.completedAt" class="mono live">Free exploration</span>
          <button v-if="room" class="quiet" @click="showNotes">Route &amp; plate</button>
          <button v-if="!room || !home" class="quiet" @click="emit('open','Basin map')"><Map /> Basin map</button>
          <slot :room="room" />
        </div>
      </section>
    </article>
    <aside v-if="reading" ref="notes" tabindex="-1" aria-label="Regional field notes">
      <section class="mission">
        <button @click="closeNotes">← Back to controls</button>
        <h1>The Regional Network</h1>
        <p v-if="region.echo?.completedAt" class="live">The Bellweather records are in your logbook.<span v-if="!home"> Return to Northlight to use the recovered instruments.</span></p>
        <p v-else-if="exchangeTime(region)" class="live">{{ home ? 'The basin map has roads to Millcross and Riverbend. Ev has a lead on the Bellweather records. Open the investigation at the station.' : 'Return to Northlight to check in with Ev.' }}</p>
        <p v-else-if="region.completedAt" class="live">Link confirmed. <template v-if="!region.traffic?.gate?.messages[0]?.ack">Nia has a short message for Rowan. Open the traffic desk to hear it on Riverbend’s watch.</template> Rowan needs help with a seed exchange.</p>
        <p v-else-if="region.relay">Riverbend heard you through Alder. Bring the station back to Northlight.</p>
        <p v-else-if="region.direct">Direct contact logged. Can the relay carry the same traffic at lower power?</p>
        <p v-else-if="region.controller.fixed">Controller repaired. Test the route through Alder.</p>
        <p v-else-if="schedule.ready && !region.trial">Morning check-in · Millcross. The rig is free for your own calls.</p>
        <p v-else>Rowan asks, “Can you reach Riverbend? Try their direct channel and check the route through Alder.”</p>
        <ol>
          <li v-for="task in tasks.filter(t => !t.optional || t.done || !region.completedAt)" :key="task.name" :class="{past:task.done}" :aria-current="task.name===current ? 'step' : undefined">
            <i><Check v-if="task.done" /></i>{{ task.name }}<span v-if="task.done" class="sr"> complete</span>
          </li>
        </ol>
      </section>
      <section class="status">
        <h2>Alder service plate</h2>
        <div>Controller <span :class="{ live:online(region) }">{{ online(region) ? 'Online' : 'Offline' }}</span></div>
        <div>Output <span>{{ mhz(repeater.output) }} MHz</span></div>
        <div>Input <span>{{ mhz(repeater.input) }} MHz</span></div>
        <div>CTCSS <span>{{ repeater.tone }} Hz</span></div>
        <hr>
        <h2>Station directory</h2>
        <template v-for="station in stations" :key="station">
          <div>{{ station }} <span>{{ stationStatus(region,station) }}</span></div>
          <p class="mono">{{ frequencies(station).map(c => mhz(c.khz) + (c.via ? ' via Alder' : ' simplex')).join(' · ') }}</p>
        </template>
        <hr>
        <h2>Listening windows</h2>
        <p>Riverbend listens for {{ windowText('Riverbend') }}. {{ simplexWindowText() }}</p>
        <p>Millcross listens on simplex for {{ windowText('Millcross') }}.</p>
        <p class="mono">FM · Local time · Simulation only</p>
      </section>
    </aside>
  </main>
</template>

<style scoped>
.handover { margin-block:12px; padding-left:16px; border-left:3px solid #be9254 }
.handover button { margin-top:8px }
.slate { display:flex; flex-wrap:wrap; gap:12px; align-items:center; color:var(--green) }
.world h2 { font-size:clamp(22px,2.8vw,42px); scroll-margin-top:96px }
.return-strip,.tools { display:flex; flex-wrap:wrap; align-items:center; gap:7px 14px }
.return-strip { padding:10px 16px; background:#0b171ded; border-bottom:1px solid #a7825c; border-radius:9px 9px 0 0 }
.return-strip h2 { font-size:22px; scroll-margin-top:96px }
.return-strip button { color:#ffe1ad; background:#131f24; border-color:#746045; padding:7px 12px }
.return-strip button:last-child { margin-left:auto }
.tools { margin-top:8px; color:var(--muted) }
.habitat aside { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr)); align-items:start; padding:12px; max-width:1024px; margin:0 auto }
.exploring .station-bar { padding:16px max(4%,calc((100% - 1180px)/2)); background:linear-gradient(#17252b,#0d181f); border-top:2px solid #ca924f }
.exploring .station-bar p { font-size:18px; margin-top:7px }
.exploring .station-bar .slate { font-size:16px }
@media(max-width:640px){
  .return-strip { gap:4px; padding:6px 9px; justify-content:space-between }
  .return-strip button:last-child { margin-left:0 }
  .return-strip h2 { font-size:19px; scroll-margin-top:185px }
  .return-strip h2 svg { display:none }
  .return-strip .mono { order:4 }
  .return-strip button { font-size:14px; padding:6px }
}
.station-bar { background:linear-gradient(115deg,#283b48,#19242e); padding:20px clamp(17px,2.2vw,34px); border-bottom:1px solid var(--line) }
.station-bar .row { flex-wrap:wrap }
.station-bar .actions { margin-top:15px; gap:8px }
.station-bar button { padding:9px 12px }
.station-bar span:not(.live),.status p { color:#c1d1db }
.station-bar h2 svg { color:var(--gold) }
h1 { margin-bottom:12px }
ol { grid-template-rows:repeat(4,auto); margin:15px 0; padding-top:10px }
li { gap:10px }
li i { flex:none }
hr { border:0; border-top:1px solid var(--line); margin:18px 0 }
.status div span { color:white }
.status div span.live { color:var(--green) }
.status p { margin-top:10px; font-size:16px }
.status p.mono { font-size:12px }
.sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
@media(max-width:640px){ .station-bar button { flex:auto } }
</style>
