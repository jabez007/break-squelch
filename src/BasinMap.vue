<script setup lang="ts">
import { computed } from 'vue'
import { sites, type Location } from './network.ts'
import type { Entry } from './story.ts'

const props = defineProps<{ evidence: Entry[], recovered: boolean, linked?: Location, direct?: Location }>()
const heard = computed(() => props.evidence.some(item => item.id === 'observation.millcross.first-reception'))
const contact = computed(() => props.evidence.some(item => item.id === 'clue.e03'))

// Draw east and north at the same scale, with north toward the top of the SVG.
function plot({x,y}:{x:number,y:number}) {
  return {x:191 + 9*x, y:221 - 9*y}
}
const home = plot(sites.Northlight)
const mill = plot(sites.Millcross)
const alder = plot(sites.Alder)
const river = plot(sites.Riverbend)
const depot = plot({x:9/Math.SQRT2, y:-9/Math.SQRT2})
</script>

<template>
  <p>Ev's sketch of the Ashwater Basin. North is up. Distances are approximate.</p>
  <svg class="chart" viewBox="0 0 440 320" aria-hidden="true">
    <defs>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M0 24V0H24" stroke="#736c58" stroke-opacity=".22" fill="none"/>
      </pattern>
      <path id="contour" d="M-40 105Q42 26 92 48T175 42Q208 15 241 40T330 87T487 61"/>
    </defs>
    <rect width="440" height="320" fill="url(#grid)"/>
    <g stroke="#928c69" opacity=".54" fill="none">
      <use v-for="n in 9" :key="n" href="#contour" :y="(n - 5) * 10"/>
    </g>
    <path d="M420 -10Q350 42 390 99T331 185Q302 193 378 330" fill="none" stroke="#709697" stroke-width="7"/>
    <path :d="`M${home.x} ${home.y}q36 12 41 36L${depot.x} ${depot.y}`" fill="none" stroke="#897252" stroke-width="3" stroke-dasharray="6 4"/>
    <line v-if="heard" :x1="mill.x" :y1="mill.y" :x2="home.x" :y2="home.y" stroke="#1f635d" stroke-width="3" :stroke-dasharray="contact ? '0' : '4 4'"/>
    <g class="sites">
      <circle :cx="mill.x" :cy="mill.y" r="6" :fill="heard ? '#1f635d' : '#ede2be'"/>
      <path :transform="`translate(${home.x} ${home.y})`" d="M-10 0l10 -10 10 10v10h-20Z" fill="#294e46"/>
      <rect :x="depot.x - 6" :y="depot.y - 6" width="12" height="12" :fill="recovered ? '#1f635d' : '#ede2be'"/>
    </g>
    <text :x="mill.x - 60" :y="mill.y + 6">Millcross</text>
    <text :x="home.x - 16" :y="home.y + 34">Northlight</text>
    <text :x="depot.x + 28" :y="depot.y + 27">Larch Depot</text>
    <g v-if="contact" class="pencil">
      <line :x1="home.x" :y1="home.y - 12" :x2="alder.x" :y2="alder.y" :stroke-dasharray="linked === 'Northlight' ? '0' : '4 5'"/>
      <line :x1="alder.x" :y1="alder.y" :x2="river.x" :y2="river.y" :stroke-dasharray="linked || direct === 'Ridge' ? '0' : '4 5'"/>
      <line v-if="direct === 'Northlight'" :x1="home.x" :y1="home.y" :x2="river.x" :y2="river.y"/>
      <g :transform="`translate(${alder.x} ${alder.y})`">
        <path d="M-8 15L0 -15 8 15M-12 -8Q0 -24 12 -8M-18 -15Q0 -36 18 -15"/>
        <ellipse rx="31" ry="29" transform="rotate(-12)"/>
        <text x="-96" y="-2">Alder Ridge</text>
      </g>
      <circle :cx="river.x" :cy="river.y" r="6"/>
      <text :x="river.x + 30" :y="river.y + 31">Riverbend</text>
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
