<script setup lang="ts">
import type { Region } from '../region.ts'
import { signed } from '../toolkit/book.ts'
defineProps<{region:Region}>()
</script>

<template>
  <svg viewBox="0 0 580 242" aria-hidden="true" class="marks">
    <!-- Pencil marks follow the folded map and the edge of the bench. -->
    <g transform="matrix(1 -.12 .5 .54 103 216)">
      <path d="M12 12L65 8" stroke="#883821" stroke-width="3"/>
      <circle cx="12" cy="12" r="6" fill="#932c19" stroke="#ffe397"/>
      <circle cx="65" cy="8" r="5" fill="#15342b"/>
      <path v-if="region.relay" d="M65 8L47 -12L88 -6" stroke="#83351a" stroke-width="3" fill="none"/>
    </g>
    <g transform="rotate(-5 340 183)">
      <path d="M310 165h54v32h-54z" fill="#291c18" stroke="#583521"/>
      <path d="M313 166h48v29h-48z" fill="#d2b684"/>
      <path d="M320 171h33m-33 5h24m-24 6h29m-29 6h17" stroke="#735034" stroke-width="1"/>
      <circle cx="337" cy="166" r="3" fill="#a43918" stroke="#52281a"/>
      <path v-if="region.home?.checkIn" d="M340 187l4 3 9 -9" stroke="#1b5239" fill="none"/>
    </g>
    <g v-if="region.echo?.kit" transform="translate(42 175) rotate(-6)">
      <rect width="57" height="28" rx="3" fill="#162838" stroke="#0f1517"/>
      <rect width="56" height="20" rx="2" fill="#2a5369" stroke="#122a36"/>
      <path d="M5 3h46v14H5Z" fill="none" stroke="#75a0a8"/>
      <path d="M11 19h5v6h-5zm29 0h5v6h-5z" fill="#bc9551"/>
      <text x="13" y="12" fill="#f7daa6">RX KIT</text>
    </g>
    <g v-if="region.echo?.book.shelf" transform="translate(109 178) rotate(8)">
      <rect width="38" height="25" fill="#e6d4ac" stroke="#3c2e24"/>
      <path d="M0 3h38" stroke="#478165" stroke-width="5"/>
      <path d="M5 10h26M5 15h21M5 20h24" stroke="#664c2e"/>
    </g>
    <g v-if="signed(region)" transform="translate(279 208) skewX(-32) rotate(-4)">
      <rect width="59" height="23" rx="2" fill="#151e1d"/>
      <rect width="59" height="20" fill="#295047" stroke="#aa7746"/>
      <path d="M6 0v20M14 6h35v8H14z" fill="#dcba76" stroke="#39231d"/>
      <text x="19" y="12" fill="#39231d">WATCH</text>
    </g>
  </svg>
</template>

<style scoped>
.marks { position:absolute; inset:0; width:100%; height:100%; pointer-events:none }
text { font:700 6px var(--mono); letter-spacing:1px }
</style>
