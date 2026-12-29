<script setup lang="ts">
import { computed } from 'vue'
import { CircuitBoard, Lightbulb, Power } from '@lucide/vue'
import { circuit, parts, points, type Controller, type Repair } from './controller.ts'

const props = defineProps<{ controller:Controller }>()
defineEmits<{ act:[action:Repair] }>()
const readings = computed(() => circuit(props.controller))
</script>

<template>
  <section class="instrument">
    <div class="row">
      <h2><CircuitBoard /> Relay controller</h2>
      <button :aria-pressed="controller.on" @click="$emit('act','power')">
        <Power /> {{ controller.on ? 'Power on' : 'Power off' }}
      </button>
    </div>
    <p>The repeater needs 0.20 A through its 60 Ω coil. Test the isolated 12 V model relative to battery negative.</p>
    <div class="board">
      <div class="mono row">
        <span>DC voltmeter</span><strong>{{ readings.amps.toFixed(2) }} A</strong>
      </div>
      <div class="points">
        <button v-for="(name,i) in points" :key="name" :aria-pressed="controller.measured[i]" @click="$emit('act',{probe:i})">
          {{ name }} <b>{{ controller.measured[i] ? readings.volts[i] + ' V' : '· · ·' }}</b>
        </button>
      </div>
      <svg viewBox="0 0 480 55" aria-hidden="true">
        <path d="M60 0V24H100M140 24H200Q210 -5 220 24Q230 -5 240 24Q250 -5 260 24Q270 -5 280 24H420V0M180 0V24M300 0V24"/>
        <rect x="100" y="16" width="40" height="16" rx="3"/>
        <path d="M100 24H140M347 19V29M372 19V29"/>
        <text v-for="(part,i) in parts" :key="part" :x="120+i*120" y="51">{{ part }}</text>
      </svg>
    </div>
    <p class="feedback" role="status">{{ controller.message || (readings.amps ? 'Coil energized. Alder Ridge is on the air.' : 'The coil is silent.') }}</p>
    <template v-if="!controller.diagnosed">
      <div class="actions">
        <button v-for="part in parts" :key="part" @click="$emit('act',{diagnose:part})">Open {{ part.toLowerCase() }}</button>
        <button class="quiet" @click="$emit('act','guide')"><Lightbulb /> Hint</button>
      </div>
      <p v-if="controller.guided">With no current, a good coil has no voltage drop. Check where the potential falls back to zero, including the wire after the coil.</p>
    </template>
    <button v-else-if="!controller.fixed" class="primary" @click="$emit('act','fit')">Fit spare return strap</button>
    <p v-else>{{ controller.on ? 'Relay online. Check the input and output on the service plate.' : 'Controller isolated.' }}</p>
  </section>
</template>

<style scoped>
.board { padding:18px 6px; color:var(--green); background:#0d1a22; border:1px solid #42616a; border-radius:8px }
.board .row { padding:0 12px 20px }
strong { font-size:24px }
.points { display:grid; grid-template-columns:repeat(4,1fr) }
.points button { flex-direction:column; margin:0 4%; padding:10px 2px; color:#e8f5f0; font-size:clamp(13px,2.4vw,17px) }
.points b { font:500 16px var(--mono); color:var(--green) }
.board svg { width:100%; height:auto; stroke:var(--green); fill:none; stroke-width:1.5 }
text { text-anchor:middle; font:500 17px var(--mono); fill:#e8f5f0; stroke:none }
@media(max-width:520px){ text { font-size:21px } }
</style>
