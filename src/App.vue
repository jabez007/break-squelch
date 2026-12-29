<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  RadioTower, BookOpen, NotebookPen, Settings, MapPin, Sunset, ArrowRight,
  MessageCircle, Radio, Check, Zap, Mic, Crosshair, X, RotateCcw, AudioLines,
} from '@lucide/vue'
import { newGame, play, objectives, mentor, type Command } from './game.ts'
import BenchPanel from './BenchPanel.vue'
import shack from './art/shack.png'

const game = ref(newGame())
const dialog = ref<HTMLDialogElement>()
const panel = ref('')
const powered = computed(() => game.value.bench.fixed && game.value.bench.on)
function open(title: string) {
  panel.value = title
  dialog.value?.showModal()
}
function act(command: Command) {
  game.value = play(game.value, command)
}
function restart() {
  game.value = newGame()
  dialog.value?.close()
}
</script>

<template>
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
  <main class="wrap">
    <article>
      <div v-if="game.step === 0 || game.step === 3" class="scene">
        <img :src="shack" alt="Mara sits by a radio overlooking the forest and a distant tower at sunset.">
        <div class="location"><MapPin /> Pine Ridge Shack</div>
        <div class="time"><Sunset /> Day 1 &nbsp; 18:40</div>
      </div>
      <BenchPanel v-else :bench="game.bench" @operate="act({ bench: $event })" @done="act('continue')" />
      <section class="speech">
        <div class="speaker"><AudioLines /> Mara <span>Station mentor</span></div>
        <p aria-live="polite">{{ mentor(game) }}</p>
        <div v-if="game.step === 0" class="actions">
          <button class="primary" @click="act('start')">Inspect the circuit <ArrowRight /></button>
          <button v-if="!game.asked" @click="act('ask')"><MessageCircle /> What happened here?</button>
        </div>
      </section>
    </article>
    <aside>
      <section class="mission">
        <div class="eyebrow"><Crosshair /> Active mission</div>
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
        <div><Mic /> Microphone <span>Missing</span></div>
      </section>
    </aside>
  </main>
  <dialog ref="dialog" aria-labelledby="panel-title">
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
    </template>
    <template v-else-if="panel === 'Logbook'">
      <h3>Day 1 · Pine Ridge</h3>
      <p v-if="!game.step">A silent receiver and an operator named Mara.</p>
      <p v-else>Mara and I checked the station supply.</p>
      <p v-if="game.bench.diagnosed">T5A · Measured 12 V across the open fuse. {{ game.bench.assisted ? 'With help' : 'First try' }}.</p>
      <p v-if="powered">Power restored to the receiver.</p>
    </template>
    <template v-else-if="panel === 'Settings'">
      <p>First Contact is a simulation. No radio signals leave your device.</p>
      <button @click="panel = 'Restart mission?'"><RotateCcw /> Restart mission</button>
    </template>
    <template v-else>
      <p>This will replace your current progress.</p>
      <button @click="restart">Restart from the beginning</button>
    </template>
  </dialog>
</template>
