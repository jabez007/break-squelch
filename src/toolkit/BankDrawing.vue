<script setup lang="ts">
import type { Layout } from './instruments.ts'
defineProps<{layout:Layout,on:boolean,voltage:number}>()
</script>

<template>
  <svg viewBox="0 0 350 122" role="img" :aria-label="'Resistors in '+layout+' with a series current link and '+(on?'closed':'open')+' switch'">
    <g fill="none" stroke="currentColor" stroke-width="2">
      <path d="M24 52V25H63 M93 25H124 M24 62V101H324V25H300 M10 52H38 M17 62H31" />
      <path :d="on?'M63 25H93':'M63 25L89 10'" />
      <path d="M124 25h12l6 -8 10 16 10 -16 10 16 6 -8h24" />
      <path :d="layout==='series'?'M202 25H220':'M202 25H300 M124 25V62H220 M300 62V25'" />
      <path :transform="layout==='series'?'translate(0 0)':'translate(0 37)'" d="M220 25h8l6 -8 10 16 10 -16 10 16 6 -8H300" />
      <circle cx="174" cy="101" r="5" fill="currentColor" />
    </g>
    <g fill="currentColor" font-size="13"><text x="36" y="69">{{ voltage }} V</text><text x="136" y="48">R1</text>
      <text x="237" :y="layout==='series'?48:85">R2</text><text x="112" y="94">mA link</text></g>
  </svg>
</template>
