<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  RadioTower, BookOpen, NotebookPen, Settings, MapPin, Sunset, ArrowRight,
  MessageCircle, Radio, Check, Zap, Mic, Crosshair, X, RotateCcw, AudioLines,
} from '@lucide/vue'
import { newGame, play, objectives, mentor, type Command } from './game.ts'
import { useProgress } from './progress.ts'
import { useOffline } from './offline.ts'
import SavePanel from './SavePanel.vue'
import BenchPanel from './BenchPanel.vue'
import RadioPanel from './RadioPanel.vue'
import { circuit } from './bench.ts'
import { channel, mhz, message } from './radio.ts'
import depot from './art/depot.png'
import shack from './art/shack.png'

const { game, ready, status, warning, replace } = useProgress()
const { offline, install } = useOffline()
const dialog = ref<HTMLDialogElement>()
const panel = ref('')
const powered = computed(() => game.value.bench.fixed && game.value.bench.on)
function open(title: string) {
  panel.value = title
  dialog.value?.showModal()
}
function act(command: Command) {
  replace(play(game.value, command))
}
function restore(next = newGame()) {
  replace(next)
  dialog.value?.close()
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
        <button aria-label="Settings" @click="open('Settings')"><Settings /></button>
      </nav>
    </div>
  </header>
  <p v-if="warning" role="alert" class="wrap feedback">{{ warning }}</p>
  <main class="wrap">
    <article>
      <div v-if="[0,5,7].includes(game.step) && !game.testing" class="scene">
        <img v-if="game.away" :src="depot" alt="A trail leads through the pines to a signal hut and a tool case.">
        <img v-else :src="shack" alt="Mara sits by a radio overlooking the forest and a distant tower at sunset.">
        <div class="location"><MapPin /> {{ game.away ? 'West Ridge Hut' : 'Pine Ridge Shack' }}</div>
        <div class="time"><Sunset /> Day 1 &nbsp; {{ game.step === 7 ? '19:25' : game.away ? '19:05' : game.step === 5 ? '18:50' : '18:40' }}</div>
      </div>
      <RadioPanel v-else-if="[3,4,6].includes(game.step)" :game="game" @act="act" />
      <BenchPanel v-else :bench="game.testing ? game.field : game.bench" @operate="act({ bench: $event })" @done="act('continue')" />
      <section class="speech">
        <div class="speaker"><AudioLines /> {{ game.away ? 'Field notes' : 'Mara' }} <span>{{ game.away ? 'West Ridge' : 'Station mentor' }}</span></div>
        <p aria-live="polite">{{ mentor(game) }}</p>
        <div v-if="game.step === 0" class="actions">
          <button class="primary" @click="act('start')">Inspect the circuit <ArrowRight /></button>
          <button v-if="!game.asked" @click="act('ask')"><MessageCircle /> What happened here?</button>
        </div>
        <div v-if="game.step === 5" class="actions">
          <button v-if="!game.packed" class="primary" @click="act('pack')">Pack meter and spares</button>
          <button v-else-if="!game.away" class="primary" @click="act('travel')">Hike to West Ridge <ArrowRight /></button>
          <template v-else>
            <button v-if="!game.testing && !circuit(game.field).amps" class="primary" @click="act('test')">Inspect the tester</button>
            <button v-else-if="!game.testing && !game.microphone" class="primary" @click="act('take')">Take microphone</button>
            <button :class="{primary: game.microphone}" @click="act('return')">Return to shack</button>
          </template>
        </div>
        <div v-if="game.step === 7" class="actions">
          <button class="primary" @click="open('Logbook')"><NotebookPen /> Review contact</button>
          <button @click="open('Restart mission?')">Play again</button>
        </div>
      </section>
    </article>
    <aside>
      <section class="mission">
        <div class="eyebrow"><Crosshair /> {{ game.step === 7 ? 'Mission complete' : 'Active mission' }}</div>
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
        <div><Mic /> Microphone <span :class="{live: game.connected}">{{ game.connected ? 'Connected' : game.microphone ? 'In pack' : 'Missing' }}</span></div>
      </section>
    </aside>
  </main>
  <footer class="wrap row mono">
    <span>{{ warning ? 'Check save status' : status }}</span>
    <button v-if="offline.startsWith('Retry')" @click="install">{{ offline }}</button>
    <span v-else>{{ offline }}</span>
  </footer>
  <dialog ref="dialog" @close="panel = ''" aria-labelledby="panel-title">
    <div class="row">
      <h2 id="panel-title">{{ panel }}</h2>
      <button aria-label="Close" @click="dialog?.close()"><X /></button>
    </div>
    <template v-if="panel === 'Field manual'">
      <h3>Tracing a break</h3>
      <p>The meter compares a point on the wire to the battery's negative terminal. An open circuit has a break, so no current flows. The supply voltage appears across that break.</p>
      <h3>Ohm's law</h3>
      <p>Current in amperes equals voltage in volts divided by resistance in ohms. A 12 V supply across a 24 Ω load gives 0.5 A. Double the resistance and the current halves.</p>
      <p>These are ideal virtual parts. The simulated receiver acts as a resistor for this exercise.</p>
      <h3>Finding a voice</h3>
      <p>Frequency tells you where to listen. One step here is 5 kHz, or 0.005 MHz. Peaks show relative signal strength. You can also use the arrow keys on the tuning slider.</p>
      <p>FM carries sound in frequency changes. AM uses amplitude changes. Use the matching mode and set squelch at or below the signal level to hear it.</p>
      <h3>Making a call</h3>
      <p>Listen for an invitation, name the station you want, then give your own ID. Report how clearly you hear them. These fictional IDs and channels are for simulation only.</p>
    </template>
    <template v-else-if="panel === 'Logbook'">
      <h3>Day 1 · Pine Ridge</h3>
      <p v-if="!game.step">A silent receiver and an operator named Mara.</p>
      <p v-else>Mara and I checked the station supply.</p>
      <p v-if="game.bench.diagnosed">T5A · Measured 12 V across the open fuse. {{ game.bench.assisted ? 'With help' : 'First try' }}.</p>
      <p v-if="powered">T4A · Power restored to the receiver.</p>
      <template v-if="game.step >= 5">
        <h3>18:50 · {{ mhz(channel) }} MHz FM</h3>
        <p>T4B · Copied a voice transmission. Witness account, unconfirmed.</p>
        <blockquote>{{ message }}</blockquote>
      </template>
      <p v-if="game.field.diagnosed">T7D · Traced a 9 V drop to the broken tester lead. {{ game.field.assisted ? 'With help' : 'First try' }}.</p>
      <p v-if="game.microphone">Recovered a working microphone at West Ridge.</p>
      <template v-if="game.step === 7">
        <h3>19:25 · First contact</h3>
        <p>Pine Ridge called Alder Lookout on {{ mhz(game.radio.khz) }} MHz FM, two meters. Report sent: loud and clear.</p>
        <p>T2A · Listened, identified and replied. {{ game.coached ? 'With feedback' : 'First try' }}.</p>
      </template>
    </template>
    <template v-else-if="panel === 'Settings'">
      <SavePanel :game="game" @restore="restore" />
      <p>First Contact is a simulation. No radio signals leave your device.</p>
      <button @click="panel = 'Restart mission?'"><RotateCcw /> Restart mission</button>
    </template>
    <template v-else>
      <p>This will replace your current progress.</p>
      <button @click="restore()">Restart from the beginning</button>
    </template>
  </dialog>
  </template>
</template>
