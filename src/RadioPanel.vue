<script setup lang="ts">
import { computed, ref, onUnmounted, watch } from 'vue'
import { Radio, Minus, Plus, Headphones, Mic, Volume2, VolumeX, NotebookPen } from '@lucide/vue'
import { low, high, mhz, strength, receive } from './radio.ts'
import { acknowledgement, identify, report } from './story.ts'
import { clockTime, localTime, nextChange, onAir } from './schedule.ts'
import type { Command, Game } from './game.ts'

import type { Mixer } from './scene/audio.ts'

const props = defineProps<{ game: Game, audio:Mixer }>()
const emit = defineEmits<{ act: [action: Command] }>()
const dial = computed(() => props.game.radio)
const signal = computed(() => receive(dial.value, props.game.minute))
const active = computed(() => onAir(props.game.minute))
const change = computed(() => nextChange(props.game.minute))
const bars = Array.from({ length: (high - low) / 5 + 1 }, (_, i) => low + i * 5)
const text = computed(() => {
  if (!dial.value.listening) return 'Listen to check the signal at this frequency.'
  if (props.game.called) return acknowledgement
  return signal.value.text
})

const sound = ref(false)
const silent = computed(() => props.audio.mix.muted || !props.audio.mix.Radio || props.audio.unavailable.value)
watch([sound,signal],() => {
  props.audio.receiverNoise.value = sound.value && !signal.value.muted ? .13 / signal.value.level : 0
})
onUnmounted(() => { props.audio.receiverNoise.value = 0 })
</script>

<template>
  <section class="instrument">
    <div class="row">
      <h2 tabindex="-1"><Radio /> VHF transceiver</h2>
      <button @click="sound=!sound" :disabled="silent" :aria-pressed="sound && !silent">
        <Volume2 v-if="sound && !silent" /><VolumeX v-else /> Hiss
      </button>
    </div>
    <div class="row schedule">
      <div>
        <div class="mono">{{ localTime(game.minute) }}</div>
        <span>{{ active ? 'Calling window closes' : 'Next calling window' }} at {{ clockTime(change) }}</span>
      </div>
      <button @click="emit('act', 'wait')" :class="{primary: !active}">
        {{ active ? 'Wait ' + (change - game.minute) + ' minutes' : 'Skip to next window' }}
      </button>
    </div>
    <div class="display mono">
      <div class="row">
        <strong>{{ mhz(dial.khz) }} <small>MHz</small></strong>
        <span>{{ dial.mode }} · {{ signal.muted ? 'Muted' : 'RX' }} · {{ signal.level }}/10</span>
      </div>
      <div class="spectrum" aria-hidden="true">
        <button v-for="f in bars" :key="f" tabindex="-1" :class="{ tuned: dial.khz === f }"
                :title="mhz(f) + ' MHz'" @click="emit('act', { khz: f })">
          <i :style="{ height: strength(f, game.minute) * 10 + '%' }"></i>
        </button>
      </div>
      <div class="row"><span>{{ mhz(low) }}</span><span>146.500</span><span>{{ mhz(high) }}</span></div>
    </div>
    <div class="row">
      <button aria-label="Down 5 kHz" :disabled="dial.khz === low" @click="emit('act', { khz: dial.khz - 5 })"><Minus /></button>
      <input type="range" aria-label="Tune frequency" :aria-valuetext="mhz(dial.khz) + ' MHz'"
             :data-next="dial.listening && signal.readable ? undefined : ''"
             :min="low" :max="high" step="5" :value="dial.khz"
             @input="emit('act', {khz: Number(($event.target as HTMLInputElement).value)})">
      <button aria-label="Up 5 kHz" :disabled="dial.khz === high" @click="emit('act', { khz: dial.khz + 5 })"><Plus /></button>
    </div>
    <div class="row controls">
      <button v-for="mode in (['FM', 'AM'] as const)" :key="mode"
              :aria-pressed="mode === dial.mode" @click="emit('act', mode)">{{ mode }}</button>
      <label>Squelch {{ dial.squelch }}
        <input type="range" min="0" max="10" :value="dial.squelch"
               @input="emit('act', {squelch: Number(($event.target as HTMLInputElement).value)})">
      </label>
      <button @click="emit('act', 'listen')"><Headphones /> Listen</button>
    </div>
    <p class="transcript" aria-live="polite">{{ text }}</p>
    <button v-if="game.step === 4 && dial.listening && signal.readable" class="primary" @click="emit('act', 'log')">
      <NotebookPen /> Log transmission
    </button>
    <template v-if="game.step === 6">
      <button v-if="!game.connected" class="primary" @click="emit('act', 'connect')"><Mic /> Connect microphone</button>
      <template v-else-if="dial.listening && signal.readable">
        <h3>{{ game.called ? 'Give a signal report' : 'Transmit a reply' }}</h3>
        <div v-if="!game.called" class="actions">
          <button data-next @click="emit('act', 'anonymous')">Hello? Anyone there?</button>
          <button @click="emit('act', 'identify')">{{ identify }}</button>
        </div>
        <div v-else class="actions">
          <button data-next @click="emit('act', 'report')">{{ report }}</button>
          <button @click="emit('act', 'unclear')">Unreadable. Say again.</button>
        </div>
      </template>
      <p v-if="game.feedback" class="feedback" role="status">{{ game.feedback }}</p>
    </template>
  </section>
</template>

<style scoped>
.display { background:#09161b; border:1px solid #425964; border-radius:6px; padding:16px; color:var(--green) }
.display strong { font-size:clamp(22px,3vw,38px); letter-spacing:1px }
small { font-size:16px }
.spectrum { display:flex; height:110px; margin:10px 0; background:linear-gradient(90deg,#75dfbe18 1px,transparent 1px) 0 0/5% 100%, linear-gradient(#75dfbe18 1px,transparent 1px) 0 0/100% 25%; border-bottom:1px solid #75dfbe80 }
.spectrum button { min-width:0; flex:1; align-items:end; border:none; padding:0; border-radius:0; background:none }
.spectrum button:hover,.spectrum .tuned { background:#ffb35e40; box-shadow: inset 0 2px var(--gold) }
.spectrum i { display:block; width:80%; background:linear-gradient(var(--green),#257572); border-top:2px solid #c3ffe5 }
.tuned i { background:var(--gold) }
input { min-width:0; flex:1; height:36px; accent-color:var(--gold); cursor:pointer }
label { display:flex; gap:10px; align-items:center; flex:1; min-width:170px }
.transcript { border-left:3px solid var(--green); padding:10px 16px; background:#102128 }
@media(max-width:620px){ .controls label { order:1; flex-basis:100% } .controls button { padding-inline:10px } }
</style>
