<script setup lang="ts">
import { computed, nextTick, provide, ref, watch } from 'vue'
import {
  Volume2, VolumeX, RadioTower, BookOpen, NotebookPen, Settings, ArrowRight,
  MessageCircle, Radio, Check, Zap, Mic, Crosshair, X, RotateCcw, AudioLines, Clock, Notebook,
} from '@lucide/vue'
import { newGame, play, objectives, mentor, type Command } from './game.ts'
import { useProgress } from './progress.ts'
import { useOffline } from './offline.ts'
import { openJob, leaveShop, work, guideJob } from './toolkit/book.ts'
import { standWatch } from './watch.ts'
import { consultReference, guideWatch } from './technician/readiness.ts'
import type { Group } from './technician/references.ts'
import OperatingPlan from './technician/OperatingPlan.vue'
import Checkpoint from './technician/Checkpoint.vue'
import { journey } from './echoes.ts'
import PracticeExam from './technician/PracticeExam.vue'
import SavePanel from './SavePanel.vue'
import { town } from './settlementRecord.ts'
import SettlementLog from './SettlementLog.vue'
import BasinMap from './BasinMap.vue'
import BenchPanel from './BenchPanel.vue'
import RadioPanel from './RadioPanel.vue'
import RegionalPanel from './RegionalPanel.vue'
import InvestigationJournal from './InvestigationJournal.vue'
import TrafficLog from './TrafficLog.vue'
import { dispatch } from './traffic.ts'
import { dayPart, nextMorning, reviewLog } from './home.ts'
import { regionalPractice, ridgeMinutes, startRegion, type Region } from './region.ts'
import { practice, supportLabels } from './learning.ts'
import { circuit } from './bench.ts'
import { headings, routeRequest } from './story.ts'
import { localTime, windowText } from './schedule.ts'
import { channels, useAudio, mixerKey } from './scene/audio.ts'
import Broadcast from './scene/Broadcast.vue'
import { cueAfter, type Cue } from './scene/cues.ts'
import WorldScene from './scene/WorldScene.vue'
import { location, places, type Target } from './scene/places.ts'

const { game, ready, status, warning, replace, replaceConfirmed } = useProgress()
const { offline, install } = useOffline()
const production = import.meta.env.PROD
const dialog = ref<HTMLDialogElement>()
const stationPanel = ref<InstanceType<typeof RegionalPanel>>()
const panelTitle = ref<HTMLElement>()
const mission = ref<HTMLElement>()
const place = computed(() => location(game.value))
const trail = ref('')
watch(place,(to,from) => {
  if (ready.value && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    trail.value = places[from].name+' → '+places[to].name
},{flush:'sync'})
// The journey is already committed. Dismissing its caption never travels again.
watch(trail,(caption,_,cleanup) => {
  if (!caption) return
  const skip = () => { trail.value = '' }
  document.addEventListener('keydown',skip)
  document.addEventListener('pointerdown',skip)
  cleanup(() => {
    document.removeEventListener('keydown',skip)
    document.removeEventListener('pointerdown',skip)
  })
})
const daylight = computed(() => ['Morning','Afternoon'].includes(dayPart(game.value.region?.minute ?? game.value.minute)))
const audio = useAudio(place,daylight)
provide(mixerKey,audio)
const { mix, choosing, unavailable } = audio
const cue = ref<Cue>()
const restored = ref(0)
function replay(clip:Cue) {
  dialog.value?.close()
  audio.stopPlayback()
  cue.value = clip
}
const scene = ref<InstanceType<typeof WorldScene>>()
const inRoom = ref(false)
const room = computed(() => inRoom.value || ([0,5,7].includes(game.value.step) && !game.value.testing))
const focusPoint = computed<Target>(() => {
  const g = game.value
  if (g.away) return g.microphone ? 'exit' : g.testing || !circuit(g.field).amps ? 'tester' : 'mic'
  if (g.step === 5) return g.packed ? 'exit' : 'storage'
  return g.step < 3 ? 'bench' : 'radio'
})
function returnToScene() {
  inRoom.value = true
  nextTick(() => scene.value?.returnFocus(focusPoint.value))
}
function resume() {
  inRoom.value = false
  nextTick(() => mission.value?.querySelector('h2')?.focus())
}
const panels = {
  log:'Handwritten log', map:'Basin map', storage:'Storage cabinet', manual:'Field manual',
  bench:'Workbench', radio:'Transceiver', exit:'Basin map', ev:'Ev Calder',
}
function shackAction(id:Target):Command | undefined {
  const { step, asked, packed } = game.value
  switch (id) {
    case 'ev': if (!step && !asked) return 'ask'; break
    case 'bench': if (!step) return 'start'; break
    case 'exit': if (step === 5 && packed) return 'travel'; break
    case 'storage': if (step === 5 && !packed) return 'pack'
  }
}
function interact(id:Target) {
  if (id === focusPoint.value && inRoom.value) return resume()
  if (game.value.away) {
    const actions = { exit:'return', tester:'test', mic:'take' } as const
    if (id in actions) return act(actions[id as keyof typeof actions])
  }
  const action = shackAction(id)
  if (action) return act(action)
  if (id in panels) open(panels[id as keyof typeof panels])
}
const panel = ref('')
const account = computed(() => game.value.evidence.find(e => e.id === 'clue.e01'))
const reply = ref<HTMLElement>()
async function revisitCall() {
  await act('ask-rowan')
  await nextTick()
  reply.value?.focus()
}
const record = computed(() => practice(game.value))
const powered = computed(() => game.value.bench.fixed && game.value.bench.on)
function regional(next: Region) {
  replace({ ...game.value, region:next })
}
async function beginRegion(rest = false) {
  const station = startRegion(game.value.minute, game.value.bench)
  regional(rest ? dispatch({...station,minute:game.value.minute},'rest') : station)
  await nextTick()
  document.querySelector<HTMLElement>('.regional h2')?.focus()
}
async function startAudio(muted:boolean) {
  audio.choose(muted)
  await nextTick()
  const target = document.querySelector<HTMLElement>('.world .target') ?? document.querySelector<HTMLElement>('main button:not(:disabled)')
  target?.focus()
}
function open(title: string) {
  const r = game.value.region
  if (title === 'Logbook' && r) {
    const reviewed = reviewLog(r,stationPanel.value?.reviewShown === true)
    if (reviewed !== r) regional(reviewed)
  } else if (title === 'Field manual') {
    if (!r) act('manual')
    else if (r.watch?.open) regional(standWatch(r,'hint',Date.now()))
    else if (r.completedAt) {
      const next = dispatch(r,'manual')
      const helped = work(next,'hint',Date.now())
      regional(guideWatch(r.view==='Quarry' ? guideJob(helped,'T7D',Date.now()) : helped))
    }
  } else if (title === 'Repeater help' && r) {
    regional(dispatch(r,'manual'))
  }
  panel.value = title
  if (dialog.value?.open) void nextTick(() => panelTitle.value?.focus())
  else dialog.value?.showModal()
}
function planReferences() {
  const r = game.value.region
  if (r?.toolkit) regional(guideJob(r,['T1B','T1F'],Date.now()))
}
function consult(group:Group) {
  replace(consultReference(game.value,group,Date.now()))
}
async function toolkitAt(id:string,guided:boolean) {
  const station = standWatch(game.value.region!,'leave',Date.now())
  dialog.value?.close()
  const job = openJob(station,id,Date.now())
  regional(guided ? work(job,'hint',Date.now()) : job)
  await nextTick()
  document.querySelector<HTMLElement>('.shop h1')?.focus()
}
async function practiceAt(place:'bench'|'radio'|'archive'|'watch') {
  const r = game.value.region!
  const station = leaveShop(standWatch(r,'leave',Date.now()))
  const next = place === 'watch' ? standWatch(station,'start',Date.now())
    : place === 'archive' ? journey(station,'open')
    : dispatch(station,place === 'bench' ? 'workbench' : 'radio')
  dialog.value?.close()
  stationPanel.value?.showInstrument()
  regional(next)
  await nextTick()
  document.querySelector<HTMLElement>('main [tabindex="-1"]')?.focus()
}
async function act(command: Command) {
  const control = document.activeElement
  const heading = mission.value?.querySelector('h2')
  if (command !== 'manual') inRoom.value = false
  const next = play(game.value, command)
  const clip = next !== game.value && cueAfter(next,command)
  replace(next)
  // Give the next operating control focus before the modal borrows it.
  if (clip) void nextTick().then(() => nextTick(() => { cue.value = clip }))
  if (!mission.value?.contains(control)) return
  await nextTick()
  // Keep focus on persistent controls such as the dial and meter probes.
  if (control?.isConnected || document.activeElement !== document.body) return
  const nextHeading = mission.value?.querySelector('h2')
  if (nextHeading && nextHeading !== heading) nextHeading.focus()
  else mission.value?.querySelector<HTMLElement>('[data-next], .speech .actions button')?.focus()
}
async function restore(next = newGame()) {
  inRoom.value = false
  restored.value++
  replaceConfirmed(next)
  trail.value = ''
  dialog.value?.close()
  // The dialog restores focus to its opener before Vue removes "Play again".
  const opener = document.activeElement
  await nextTick()
  if (!opener?.isConnected && document.activeElement === document.body) {
    mission.value?.querySelector<HTMLButtonElement>('.speech .actions button')?.focus()
  }
}
</script>

<template>
  <p v-if="!ready" role="status">Loading progress…</p>
  <template v-else>
  <header>
    <div class="wrap row">
      <div class="logo"><RadioTower /><span>BREAK<span>-SQUELCH</span></span></div>
      <nav>
        <button aria-label="Logbook" @click="open('Logbook')"><NotebookPen /><span>Logbook</span></button>
        <button aria-label="Field manual" @click="open('Field manual')"><BookOpen /><span>Field manual</span></button>
        <button :aria-label="mix.muted ? 'Enable sound' : 'Mute sound'" @click="audio.choose(!mix.muted)"><VolumeX v-if="mix.muted" /><Volume2 v-else /></button>
        <button aria-label="Settings" @click="open('Settings')"><Settings /></button>
      </nav>
    </div>
  </header>
  <div v-if="choosing" class="sound-choice actions">
    <button @click="startAudio(false)"><Volume2 /> Play with sound</button>
    <button @click="startAudio(true)"><VolumeX /> Play muted</button>
  </div>
  <p v-if="unavailable" class="wrap feedback" role="status">Sound unavailable. All dialogue is captioned.</p>
  <div v-if="trail" :key="trail" class="trail mono" aria-hidden="true" @animationend="trail=''">{{ trail }}</div>
  <Broadcast v-if="cue" :cue="cue" :audio="audio" @done="cue=undefined" />
  <p v-if="warning" role="alert" class="wrap feedback">{{ warning }}</p>
  <RegionalPanel v-if="game.region" :key="restored" ref="stationPanel" v-slot="{room:atScene}" :account="account" :region="game.region" @change="regional" @open="open" @checkpoint="open('Technician checkpoint')">
    <div class="first-call actions">
      <p v-if="account" ref="reply" tabindex="-1">Rowan Hale · “{{ account.text }}”</p>
      <button v-else class="quiet" @click="revisitCall">Ask Rowan about the Silence</button>
      <template v-if="game.region.site === 'Northlight'">
        <button v-if="!atScene" class="quiet" @click="open('Handwritten log')"><Notebook /> Ev's log</button>
        <button class="quiet" @click="open('Wall clock')"><Clock /> Wall clock</button>
      </template>
    </div>
  </RegionalPanel>
  <main v-else class="wrap habitat" :class="{ exploring:room }" @keydown.esc="!room && returnToScene()">
    <article ref="mission">
      <WorldScene ref="scene" :approach="room ? undefined : focusPoint" :key="place" :place="place" :minute="game.minute" :highlight="focusPoint"
        :exit-label="!game.away && game.step===5 && game.packed ? 'Trailhead to Larch Depot · 25 min' : undefined"
        :hidden="game.away ? (game.microphone ? ['mic','tester'] : game.testing || !circuit(game.field).amps ? ['mic'] : ['tester']) : []"
        :live="powered && !game.away" @use="interact">
        <button v-if="!game.away" aria-label="Wall clock" @click="open('Wall clock')"><Clock /> {{ localTime(game.minute) }}</button>
      </WorldScene>
      <button v-if="!room" class="back" @click="returnToScene">← Back to {{ game.away ? 'Larch Depot' : 'Northlight' }}</button>
      <RadioPanel v-if="!room && [3,4,6].includes(game.step)" :audio="audio" :game="game" @act="act" />
      <BenchPanel v-else-if="!room" :bench="game.testing ? game.field : game.bench" @operate="act({ bench: $event })" @done="act('continue')" />
      <section class="speech">
        <div v-if="room" class="activity mono">{{ game.step === 7 ? 'Mission complete' : 'First Contact · ' + objectives[game.step] }}</div>
        <div v-if="inRoom" class="actions"><button class="primary" @click="resume">Resume {{ game.testing || game.step < 3 ? 'workbench' : 'radio' }}</button></div>
        <div v-if="game.step === 7" class="incoming">
          <div class="speaker"><Radio /> Rowan Hale <span>Millcross</span></div>
          <p aria-live="polite">{{ account?.text || routeRequest }}</p>
        </div>
        <div class="speaker"><AudioLines /> {{ game.away ? 'Field notes' : 'Ev Calder' }} <span>{{ game.away ? 'Larch Depot' : 'Station mentor' }}</span></div>
        <p aria-live="polite">{{ mentor(game) }}</p>
        <div v-if="game.step === 0" class="actions">
          <button class="primary" @click="act('start')">Inspect the circuit <ArrowRight /></button>
          <button v-if="!game.asked" @click="act('ask')"><MessageCircle /> What happened here?</button>
        </div>
        <div v-if="game.step === 5" class="actions">
          <button v-if="!game.packed" class="primary" @click="act('pack')">Pack meter and spares</button>
          <button v-else-if="!game.away" class="primary" @click="act('travel')">Ride to Larch Depot <ArrowRight /></button>
          <template v-else>
            <button v-if="!game.testing && !circuit(game.field).amps" class="primary" @click="act('test')">Inspect the tester</button>
            <button v-else-if="!game.testing && !game.microphone" class="primary" @click="act('take')">Take microphone</button>
            <button :class="{primary: game.microphone}" @click="act('return')">Return to shack</button>
          </template>
        </div>
        <p v-if="game.step === 7">Ev pins a slip above the receiver. “Rowan keeps a morning round. Stay here tonight. I’ll put the kettle on.”</p>
        <div v-if="game.step === 7" class="actions">
          <button v-if="!account" class="primary" @click="act('ask-rowan')">Ask Rowan about the Silence</button>
          <button :class="{ primary: account }" class="review" @click="open('Logbook')"><NotebookPen /> Review contact</button>
          <button class="primary" @click="beginRegion(true)">Rest at Northlight · {{ localTime(nextMorning(game.minute)) }}</button>
          <button @click="beginRegion()">The Regional Network <ArrowRight /></button>
          <button @click="open('Restart mission?')">Play again</button>
        </div>
      </section>
    </article>
    <details class="fieldbook">
      <summary>Station status &amp; First Contact notes</summary>
      <aside>
        <section class="mission">
          <div class="eyebrow"><Crosshair /> {{ game.step === 7 ? 'Contact established' : 'Active mission' }}</div>
          <h1>First Contact</h1>
          <ol>
            <li v-for="(task, index) in objectives" :key="task" :class="{ past: index < game.step }"
                :aria-current="index === game.step ? 'step' : undefined">
              <i><Check v-if="index < game.step" /></i>{{ task }}
            </li>
          </ol>
        </section>
        <section class="status">
          <h2>Station status</h2>
          <div><Zap /> Power <span :class="{ live: powered }">{{ powered ? '12 V' : 'Offline' }}</span></div>
          <div><Radio /> Receiver <span :class="{ live: powered }">{{ powered ? 'Online' : 'Offline' }}</span></div>
          <div><Mic /> Microphone <span :class="{live: game.connected}">{{ game.connected ? 'Connected' : game.microphone ? 'In pack' : 'Damaged' }}</span></div>
        </section>
      </aside>
    </details>
  </main>
  <footer class="wrap row mono">
    <span>{{ warning ? 'Check save status' : status }}</span>
    <button v-if="offline.startsWith('Retry')" @click="install">{{ offline }}</button>
    <span v-else role="status">{{ offline }}</span>
  </footer>
  <dialog ref="dialog" :class="{ atlas:panel==='Basin map' }" @close="!dialog?.open && (panel = '')" aria-labelledby="panel-title">
    <div class="row">
      <h2 id="panel-title" ref="panelTitle" tabindex="-1">{{ panel }}</h2>
      <button aria-label="Close" @click="dialog?.close()"><X /></button>
    </div>
    <template v-if="panel === 'Handwritten log'">
      <button @click="open('Logbook')">Open station log</button>
      <p>Ev's handwriting fills the margins. A pressed pine needle marks a page from eleven months ago.</p>
      <div class="paper">
        <p>First week · Evening, approximate</p>
        <p>Phone still out. Heard someone reading the weather to a little boy. Lost them before I caught a name.</p>
        <p>Next morning · Local time uncertain</p>
        <p>Crossed out "station gone." Wrote "nothing heard here" instead.</p>
      </div>
      <p>In fresh pencil on the cover, Ev has written "Listen for {{ windowText('Millcross') }}."</p>
    </template>
    <template v-else-if="panel === 'Wall clock'">
      <p>The second hand has stopped just short of twelve. A strip of masking tape covers the date.</p>
      <div class="paper">
        <p class="mono">04:16 · Time uncertain</p>
        <p>"Found it like this. Could have been a flat battery. Use the station clock for the log." Ev</p>
      </div>
      <p>Station clock · {{ localTime(game.region?.minute ?? game.minute) }}</p>
    </template>
    <template v-else-if="panel === 'Storage cabinet'">
      <p>{{ game.packed ? 'Meter and spares packed.' : 'Meter and spares on the shelf.' }}</p>
      <p>Microphone · {{ game.connected ? 'Connected' : game.microphone ? 'In pack' : 'Damaged cord' }}</p>
      <p v-if="game.region?.echo?.kit">Portable receiver, decoder and satellite trainer recovered.</p>
    </template>
    <p v-else-if="panel === 'Ev Calder'">{{ mentor(game) }}</p>
    <p v-else-if="panel === 'Workbench'">Receiver supply · {{ powered ? '12 V' : 'No power' }}. {{ mentor(game) }}</p>
    <p v-else-if="panel === 'Transceiver'">{{ powered ? 'Receiver online. ' + mentor(game) : 'The dial is dark. Check the power supply on the workbench.' }}</p>
    <template v-else-if="panel === 'Basin map'">
      <BasinMap @travel="dialog?.close(); stationPanel?.travel($event)" :region="game.region" @pack="regional(dispatch(game.region!,'pack-meter'))" :evidence="game.evidence" :recovered="game.microphone" :linked="game.region?.relay?.site" :direct="game.region?.direct?.site">
        <button v-if="game.region && !town(game.region) && game.region.view!=='Quarry'" class="primary" @click="dialog?.close(); stationPanel?.depart()">
          {{ game.region.site === 'Ridge' ? 'Return to Northlight' : 'Depart for Alder Ridge' }} · {{ ridgeMinutes }} min
        </button>
      </BasinMap>
      <button v-if="game.region?.site==='Northlight' && !town(game.region) && game.region.view!=='Quarry'" @click="dialog?.close(); stationPanel?.depot()">Revisit Larch Depot · 25 min each way</button>
      <button v-if="game.step === 5 && !game.away" @click="dialog?.close(); act(game.packed ? 'travel' : 'pack')">{{ game.packed ? 'Depart for Larch Depot' : 'Pack for the trail' }}</button>
    </template>
    <template v-else-if="panel === 'Field manual' && game.region && !game.region.completedAt">
      <p>Use the basin map to plan a trip. The station directory lists channels and listening windows. Your logbook keeps previous measurements.</p>
      <p>Opening repeater help counts as guidance for unfinished relay repairs and access attempts.</p>
      <button @click="open('Repeater help')">Open repeater help</button>
    </template>
    <template v-else-if="panel === 'Field manual' || panel === 'Repeater help'">
      <template v-if="game.region?.watch?.open">
        <h3>Standing Watch · guided</h3>
        <p>{{ game.region.watch.current.notice }}</p>
        <p>Yield to existing traffic. Listen again after a channel change. Nia and Rowan keep separate watches. Give priority traffic precedence and confirm delivery before releasing the channel.</p>
      </template>
      <template v-else-if="game.region?.echo && game.region.echo.view !== 'closed'">
        <h3>Field notebook</h3>
        <p v-if="game.region.echo.book.shelf">Bellweather bench card · Keep gain fixed. Change one thing and record both readings.</p>
        <p>Inspect the ledger at Bellweather and Ev's storm log at Northlight. A copy and its original count as one source. D0 marks the first local disruption. The station clock records when you found each item.</p>
        <p>Use the receiver controls for a hint on a specific task. Taking a hint marks that task as guided. You can repeat either recording and revisit both sites.</p>
      </template>
      <template v-else-if="game.region">
        <p v-if="game.region.completedAt" class="feedback">The practice record counts this manual as guidance for unfinished regional tasks, accepted requests and any paused watch duty.</p>
        <template v-if="game.region.completedAt">
          <h3>Passing traffic</h3>
          <p>Mark a gap with a question mark. Replay plays the same reception, gaps included. Ask the sender for a repeat on a working two-way path. Check the addressee, read back the details and listen before calling. Wait for the recipient to confirm the copy. If they send a reply, carry it back to the originator.</p>
          <p>Here the rig supplies “Northlight” as your fictional ID. The messages and watches follow local story conventions. US amateur stations generally give their assigned call sign at the end of each communication and at least every ten minutes during it. These exchanges are simplified practice, not authorization to transmit.</p>
        </template>
        <h3>Working through Alder</h3>
        <p>On simplex both stations share a frequency. A repeater listens on its input and retransmits on its output. Tune to the output. Add the signed offset to that frequency to reach the input. The CTCSS tone opens the repeater receiver. You can hear its output without sending the right tone.</p>
        <h3>Reading the path</h3>
        <p>A ridge can weaken a signal even when the stations are close. Raising the antenna can clear local obstructions. A beam favors one direction. More transmit power helps the far receiver, while your own reception stays the same.</p>
        <p>The profile estimates a single obstacle. The receiver meter shows what is on the air now. The path estimates assume both stations are operating.</p>
      </template>
      <h3>Tracing a break</h3>
      <p>The meter compares a point on the wire to the battery's negative terminal. An open circuit has a break, so no current flows. The supply voltage appears across that break.</p>
      <h3>Ohm's law</h3>
      <p>Current in amperes equals voltage in volts divided by resistance in ohms. A 12 V supply across a 24 Ω load gives 0.5 A. Double the resistance and the current halves.</p>
      <p>These are ideal virtual parts. The simulated receiver acts as a resistor for this exercise.</p>
      <h3>Finding a voice</h3>
      <p>Frequency tells you where to listen. One step here is 5 kHz, or 0.005 MHz. Peaks show relative signal strength. You can also use the arrow keys on the tuning slider.</p>
      <p>FM carries sound in frequency changes. AM uses amplitude changes. Use the matching mode and set squelch at or below the signal level to hear it.</p>
      <p>Millcross listens for {{ windowText('Millcross') }}. Use the wait button to advance local time. A missed call will repeat.</p>
      <h3>Making a call</h3>
      <p>Listen for an invitation, name the station you want, then give your own ID. Report how clearly you hear them.</p>
      <p>In the US, 146.520 MHz is the national 2 meter FM simplex calling frequency. The station names are fictional. This game never transmits.</p>
    </template>
    <template v-else-if="panel === 'Logbook'">
      <SettlementLog v-if="game.region" :region="game.region" />
      <p v-if="game.region?.home?.identity?.name">Operator · {{ game.region.home.identity.name }}</p>
      <p v-if="game.region?.home?.checkIn">Latest morning check-in · Millcross · {{ localTime(game.region.home.checkIn) }}</p>
      <template v-if="game.region?.closing?.exchange">
        <h3>The Basin Is Listening</h3>
        <p>{{ localTime(game.region.closing.exchange.minute) }} · {{ game.region.closing.exchange.rig.khz }} kHz ·
          {{ game.region.closing.role==='operate' ? 'Northlight checked in with Nia at Riverbend.' : 'Heard Nia and the landing crew on simplex. Receive only.' }}</p>
      </template>
      <template v-if="game.region?.watch">
        <h3>Standing Watch · station log</h3>
        <p v-for="e in game.region.watch.first ?? game.region.watch.current.events" :key="e.duty">
          <span class="mono">{{ localTime(e.minute) }} {{ e.khz ? e.khz+' kHz' : '' }}</span><br>{{ e.note }}
        </p>
      </template>
      <template v-if="game.region">
        <InvestigationJournal v-if="game.region.echo" :echo="game.region.echo" :account="account" :region="game.region" />
        <TrafficLog v-if="game.region.completedAt" :region="game.region" />
        <h3>Regional practice record</h3>
        <p v-if="!regionalPractice(game.region).length">No regional observations yet.</p>
        <p v-for="item in regionalPractice(game.region)" :key="item.group">
          <span class="mono live">{{ item.group }}</span>
          <strong v-if="item.support"> · {{ supportLabels[item.support] }}</strong>
          <br>{{ item.note }}
        </p>
      </template>
      <h3>Northlight station log</h3>
      <p v-if="!game.evidence.length">Ev has handed me a silent receiver. No measurements recorded yet.</p>
      <section v-for="item in game.evidence" :key="item.id" class="entry">
        <h3>{{ headings[item.id] }}</h3>
        <div class="mono">{{ localTime(item.minute) }} · {{ item.source }}</div>
        <p>{{ item.text }}</p>
        <div v-if="item.id === 'observation.millcross.first-reception'" class="actions">
          <button @click="replay('reception')">Replay first reception</button>
          <button @click="replay('home')">Replay Ev’s reaction</button>
        </div>
        <div v-if="item.id === 'clue.e03'" class="actions">
          <button @click="replay('response')">Replay Rowan’s reply</button>
          <button @click="replay('contact')">Replay route request</button>
        </div>
        <p v-if="item.id === 'clue.e01'" class="feedback">This account concerns one receiver in Millcross. We have no independent confirmation.</p>
      </section>
      <p v-if="game.microphone">Recovered a working microphone at Larch Depot.</p>
      <h3 v-if="record.length">Practice record</h3>
      <p v-for="entry in record" :key="entry.group">
        <span class="mono live">{{ entry.group }}</span>
        <strong v-if="entry.success">
          · {{ supportLabels[entry.success.support] }}
          <template v-if="entry.success.firstAttempt !== undefined">
            · {{ entry.success.firstAttempt ? 'First try' : 'After feedback' }}
          </template>
        </strong>
        <br>{{ entry.note }}
      </p>
    </template>
    <Checkpoint v-else-if="panel === 'Technician checkpoint'" :game="game" @consult="consult"
      @plan="open('US operating plan')" @practice="practiceAt" @toolkit="toolkitAt" @exam="open('Element 2')" />
    <OperatingPlan v-else-if="panel === 'US operating plan'" :record="game.plans ?? {}"
      @back="open('Technician checkpoint')" @references="planReferences" @change="replace({...game,plans:$event})" />
    <PracticeExam v-else-if="panel === 'Element 2'" :exam="game.exam" @consult="consult" @change="replace({...game,exam:$event})" />
    <template v-else-if="panel === 'Settings'">
      <button @click="open('Technician checkpoint')">Technician checkpoint</button>
      <button @click="open('Element 2')">{{ game.exam ? 'Practice exam · resume or review' : 'Practice exam · optional' }}</button>
      <fieldset>
        <legend>Sound · captions always on</legend>
        <button :aria-pressed="mix.muted" @click="audio.choose(!mix.muted)">Master mute</button>
        <label v-for="channel in channels" :key="channel">{{ channel }}
          <input v-model.number="mix[channel]" type="range" min="0" max="100"> {{ mix[channel] }}%
        </label>
      </fieldset>
      <SavePanel :game="game" @restore="restore" />
      <p>Break-Squelch is a simulation. No radio signals leave your device.</p>
      <p v-if="production"><a href="./licenses.txt" target="_blank" rel="noopener">Third-party notices</a></p>
      <button @click="open('Restart mission?')"><RotateCcw /> Restart mission</button>
    </template>
    <template v-else-if="panel === 'Restart mission?'">
      <p>This will replace all progress and start First Contact again.</p>
      <button @click="restore()">Restart from the beginning</button>
    </template>
  </dialog>
  </template>
</template>
