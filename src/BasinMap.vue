<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { openingTime } from './home.ts'
import { localTime } from './schedule.ts'
import { town, towns, type Town } from './settlementRecord.ts'
import { roadsOpen, journeyTime, type Destination } from './neighbors.ts'
import { signed } from './toolkit/book.ts'
import { online, type Region } from './region.ts'
import { assess, channels } from './network.ts'
import { stationStatus } from './traffic.ts'
import { explain } from './radioReport.ts'
import { mhz } from './radio.ts'
import { sites, type Location } from './network.ts'
import type { Entry } from './story.ts'

const emit = defineEmits<{pack:[],travel:[to:Destination]}>()
const packed = ref<HTMLElement>()
async function pack() {
  emit('pack')
  await nextTick()
  packed.value?.focus()
}
const props = defineProps<{ region?:Region, evidence: Entry[], recovered: boolean, linked?: Location, direct?: Location }>()
const heard = computed(() => props.evidence.some(item => item.id === 'observation.millcross.first-reception'))
const contact = computed(() => props.evidence.some(item => item.id === 'clue.e03'))

function trip(r:Region,to:Town | 'Quarry') {
  const travel = journeyTime(r,to)
  const arrival = r.minute+travel
  const open = openingTime(arrival)
  return travel+' min'+(open === arrival ? '' : ' + wait until '+localTime(open))
}

const routes = computed(() => {
  const r = props.region
  if (!r) return []
  return channels.map(c => {
    const path = assess({...r.rig,khz:c.khz},r.site,r.minute,online(r))
    const usable = path.reason === 'contact'
    const report = usable ? (c.via ? 'A call through Alder should get through.' : 'A direct call should get through.') : explain(path)
    return {...c,usable,report}
  })
})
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
  <div class="spread">
    <div>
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
    </div>
    <div class="trail-page">
      <template v-if="region && !town(region) && region.view!=='Quarry'">
        <h3>{{ region.site === 'Ridge' ? 'Downhill to Northlight' : 'Alder Ridge trail' }}</h3>
        <p>Northlight and Larch Depot visited. Alder Ridge · {{ region.home?.ridge || region.controller.fixed || region.site === 'Ridge' || region.trial?.site==='Ridge' ? 'Visited' : 'Trail open' }}. Check the controller circuit with a meter. Take the portable radio on the ridge trail.</p>
        <button v-if="region.site==='Northlight' && !region.home?.meter" @click="pack">Pack bench meter</button>
        <p ref="packed" tabindex="-1" role="status">{{ region.home?.meter ? 'Bench meter packed.' : 'A loan meter is available in the cabinet at Alder.' }}</p>
        <slot />
      </template>
      <p v-else-if="!region && !contact">The ridge trail opens after your first two-way contact with Millcross.</p>
      <p v-else-if="!region">Rest at Northlight or start The Regional Network to take the ridge trail.</p>
      <p>Millcross · {{ contact ? 'Two-way contact' : heard ? 'Heard only' : 'Unconfirmed' }}. Six kilometers west of Northlight.</p>
      <p>Larch Depot · {{ recovered ? 'Microphone recovered' : 'Repair workshop' }}. Nine kilometers southeast.</p>
      <p v-if="direct" class="live">Riverbend · Simplex contact logged from {{ direct }}.</p>
      <p v-if="linked" class="live">Riverbend · Two-way contact via Alder Ridge from {{ linked }}.</p>
      <p v-else-if="contact" class="feedback">Ev has circled the tower on Alder Ridge to the north. The old relay path to Riverbend is still unconfirmed.</p>
    </div>
  </div>
  <template v-if="region">
    <template v-if="roadsOpen(region)">
      <h3>Settlement roads</h3>
      <p>On settlement visits your radio stays at Northlight. The mill and landing have public records to compare.</p>
      <div class="actions">
        <template v-for="to in towns" :key="to">
          <button v-if="town(region)!==to" @click="emit('travel',to)">{{ region.neighbors?.[to] ? 'Revisit' : 'Visit' }} {{ to }} · {{ trip(region,to) }}</button>
          <span v-else>{{ to }} · Here</span>
        </template>
        <button v-if="signed(region) && region.view!=='Quarry'" @click="emit('travel','Quarry')">{{ region.quarry ? 'Revisit' : 'Visit' }} Quarry Exchange · {{ trip(region,'Quarry') }}</button>
        <button v-if="town(region) || region.view==='Quarry'" @click="emit('travel','Northlight')">Return to Northlight · {{ journeyTime(region,'Northlight') }} min</button>
      </div>
    </template>
    <p v-if="region.echo">Bellweather Station · {{ region.echo.visited ? 'Visited' : 'Lead from Ev' }}. Take the archive trail through the investigation at Northlight.</p>
    <p v-if="signed(region)">Quarry Exchange · {{ region.view==='Quarry' ? 'Here' : region.quarry ? 'Visited' : 'Workshop open' }}. The Northlight toolkit stays available.</p>
    <h3>Radio paths</h3>
    <p>Lines show logged routes and leads. Estimates below assume you retune only the dial at {{ region.site }}.</p>
    <details v-for="c in routes" :key="c.khz">
      <summary>{{ c.station }} · {{ stationStatus(region,c.station) }} · {{ mhz(c.khz) }} {{ c.via ? 'via Alder' : 'simplex' }} · {{ c.usable ? 'Usable now' : 'Unavailable' }}</summary>
      <p>{{ c.report }}</p>
    </details>
  </template>
</template>

<style scoped>
.spread { margin-block:14px; border-block:1px solid #736c58; padding:8px 0 }
.spread p { margin:8px 0; font-size:16px }
.spread h3 { margin:6px 0 }
@media(min-width:840px) {
  .spread { display:grid; grid-template-columns:1.17fr 1fr; gap:26px }
  .trail-page { align-self:center }
}

summary { padding:10px 0; cursor:pointer }
.chart { width:100%; height:auto; background:#ede2be; border-radius:3px; display:block }
.sites { stroke:#294e46; stroke-width:2 }
text { font:600 19px Barlow,sans-serif; text-anchor:middle; fill:#233437; stroke:#ede2be; stroke-width:5px; paint-order:stroke }
.pencil { fill:none; stroke:#a43b25; stroke-width:2.3; stroke-linecap:round }
.pencil text { fill:#872617 }
</style>
