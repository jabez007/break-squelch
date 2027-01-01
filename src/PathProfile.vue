<script setup lang="ts">
import { computed } from 'vue'
import type { Assessment } from './network.ts'

const props = defineProps<{ path: Assessment['up'] }>()
const y = (height: number) => 178 - (height - 80) * 0.35
const blocked = computed(() => props.path.clearance < 0)
const line = computed(() => blocked.value ? '#ffb35e' : '#75dfbe')
const ground = computed(() => {
  const {from, to, peak} = props.path
  const a = y(from) + 6
  const b = y(to) + 6
  const mid = y(peak)
  return 'M0 192 V' + a + ' H40 L112 ' + (a*.72+mid*.28+12) + ' L194 ' + (a*.4+mid*.6+5)
    + ' L238 ' + (a*.35+mid*.65+13) + ' L320 ' + mid + ' L357 ' + (mid*.84+b*.16+9)
    + ' L412 ' + (mid*.53+b*.47+4) + ' L522 ' + (mid*.22+b*.78+8) + ' L600 ' + b + ' H640 V192Z'
})
</script>

<template>
  <figure>
    <svg viewBox="0 0 640 192" aria-hidden="true">
      <defs>
        <linearGradient id="skyline" x2="0" y2="1">
          <stop stop-color="#142636"/><stop offset="1" stop-color="#41626b"/>
        </linearGradient>
        <linearGradient id="slope" x2="0" y2="1">
          <stop stop-color="#204944"/><stop offset="1" stop-color="#0c1b24"/>
        </linearGradient>
        <pattern id="terrain-grid" width="35" height="24" patternUnits="userSpaceOnUse">
          <path d="M35 0H0V24" stroke="#9cd6cd" stroke-opacity=".18" fill="none"/>
        </pattern>
      </defs>
      <rect width="640" height="192" fill="url(#skyline)"/>
      <rect width="640" height="192" fill="url(#terrain-grid)"/>
      <path :d="ground" fill="url(#slope)" stroke="#8bb9a9" stroke-width="1.2"/>
      <path :d="'M40 '+y(path.from)+' L600 '+y(path.to)" :stroke="line" stroke-width="2" stroke-dasharray="6 5"/>
      <path :d="'M320 '+y(path.peak)+' V'+y((path.from+path.to)/2)" :stroke="line" stroke-width="2"/>
      <circle cx="320" :cy="y(path.peak)" r="4" :fill="line"/>
      <g v-for="(height,i) in [path.from,path.to]" :key="i" :transform="'translate('+(i ? 600 : 40)+' '+y(height)+')'">
        <path d="M-8 16L0 0L8 16M-4 9H4M0 0V-9" stroke="#f6f4ec" stroke-width="2" fill="none"/>
        <circle r="4" fill="#f6f4ec"/>
      </g>
      <text x="17" y="24">{{ path.a }}</text>
      <text x="623" y="24" text-anchor="end">{{ path.b }}</text>
      <text x="320" y="24" text-anchor="middle" :style="{ fill:line }">{{ path.km.toFixed(1) }} km</text>
      <text x="320" y="181" text-anchor="middle">{{ path.peak }} m terrain sample</text>
    </svg>
    <figcaption class="mono">
      <span>{{ path.a }} to {{ path.b }} · {{ path.km.toFixed(1) }} km</span>
      <span>{{ path.peak }} m terrain sample</span>
      <span :style="{ color:line }">{{ blocked ? 'Ridge above path' : 'Clearance' }} · {{ Math.abs(path.clearance).toFixed(0) }} m</span>
      <span>Diffraction loss · {{ path.obstruction.toFixed(1) }} dB</span>
    </figcaption>
  </figure>
</template>

<style scoped>
figure { margin:0; border:1px solid #42616a; border-radius:8px; overflow:hidden; background:#0d1921 }
svg { display:block; width:100%; height:auto }
text { fill:#f2f5e9; font:500 16px var(--mono) }
figcaption { display:grid; grid-template-columns:1fr auto; gap:6px 14px; padding:8px 15px }
@media(max-width:850px){ figcaption { grid-template-columns:1fr } }
@media(max-width:560px){ text { font-size:21px } figcaption { font-size:12px } }
</style>
