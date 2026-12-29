<script setup lang="ts">
import { computed } from 'vue'
import type { Location } from './network.ts'
import type { Entry } from './story.ts'

const props = defineProps<{ evidence: Entry[], recovered: boolean, linked?: Location, direct?: Location }>()
const heard = computed(() => props.evidence.some(item => item.id === 'observation.millcross.first-reception'))
const contact = computed(() => props.evidence.some(item => item.id === 'clue.e03'))
</script>

<template>
  <p>Ev's sketch of the Ashwater Basin. North is up. Distances are approximate.</p>
  <svg class="chart" viewBox="0 0 440 265" aria-hidden="true">
    <defs>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M0 24V0H24" stroke="#736c58" stroke-opacity=".22" fill="none"/>
      </pattern>
      <path id="contour" d="M-40 105Q42 26 92 48T175 42Q208 15 241 40T330 87T487 61"/>
    </defs>
    <rect width="440" height="265" fill="url(#grid)"/>
    <g stroke="#928c69" opacity=".54" fill="none">
      <use v-for="n in 9" :key="n" href="#contour" :y="(n - 5) * 10"/>
    </g>
    <path d="M420 -10Q350 42 390 99T331 185Q302 193 378 280" fill="none" stroke="#709697" stroke-width="7"/>
    <path d="M212 146Q248 162 253 185L304 214" fill="none" stroke="#897252" stroke-width="3" stroke-dasharray="6 4"/>
    <path v-if="heard" d="M77 146H212" stroke="#1f635d" stroke-width="3" :stroke-dasharray="contact ? '0' : '4 4'"/>
    <g class="sites">
      <circle cx="77" cy="146" r="6" :fill="heard ? '#1f635d' : '#ede2be'"/>
      <path d="M202 146l10 -10 10 10v9h-20Z" fill="#294e46"/>
      <rect x="298" y="208" width="12" height="12" :fill="recovered ? '#1f635d' : '#ede2be'"/>
    </g>
    <text x="77" y="176">Millcross</text>
    <text x="212" y="176">Northlight</text>
    <text x="304" y="244">Larch Depot</text>
    <g v-if="contact" class="pencil">
      <path d="M212 134L213 55" :stroke-dasharray="linked === 'Northlight' ? '0' : '4 5'"/>
      <path d="M213 55L371 85" :stroke-dasharray="linked || direct === 'Ridge' ? '0' : '4 5'"/>
      <path v-if="direct === 'Northlight'" d="M212 134L371 85"/>
      <path d="M205 66L213 36 221 66M201 43Q213 27 225 43M195 36Q213 15 231 36"/>
      <ellipse cx="212" cy="49" rx="31" ry="29" transform="rotate(-12 212 49)"/>
      <circle cx="371" cy="85" r="6"/>
      <text x="116" y="47">Alder Ridge</text>
      <text x="354" y="116">Riverbend</text>
    </g>
  </svg>
  <p>Millcross · {{ contact ? 'Two-way contact' : heard ? 'Heard only' : 'Unconfirmed' }}. Six kilometers west of Northlight.</p>
  <p>Larch Depot · {{ recovered ? 'Microphone recovered' : 'Repair workshop' }}. Nine kilometers southeast.</p>
  <p v-if="direct" class="live">Riverbend · Simplex contact logged from {{ direct }}.</p>
  <p v-if="linked" class="live">Riverbend · Two-way contact via Alder Ridge from {{ linked }}.</p>
  <p v-else-if="contact" class="feedback">Ev has circled the tower on Alder Ridge to the north. The old relay path to Riverbend is still unconfirmed.</p>
</template>

<style scoped>
.chart { width:100%; height:auto; background:#ede2be; border-radius:3px; display:block }
.sites { stroke:#294e46; stroke-width:2 }
text { font:600 19px Barlow,sans-serif; text-anchor:middle; fill:#233437; stroke:#ede2be; stroke-width:5px; paint-order:stroke }
.pencil { fill:none; stroke:#a43b25; stroke-width:2.3; stroke-linecap:round }
.pencil text { fill:#872617 }
</style>
