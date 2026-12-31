<script setup lang="ts">
import { computed } from 'vue'
import { collection } from './encounters.ts'
import { exchangeTime } from './echoRecord.ts'
import { localTime } from './schedule.ts'
import type { Region } from './region.ts'

const props = defineProps<{region:Region}>()
const job = computed(() => collection(props.region))
</script>

<template>
  <section v-if="exchangeTime(region)" class="ledger">
    <h3>{{ job.title }} · {{ job.status }}</h3>
    <p>6 offered · 4 requested · 2 retained at Millcross</p>
    <p>Agreement acknowledged · {{ localTime(exchangeTime(region)!) }}</p>
    <p>{{ job.note }}</p>
    <p v-if="region.neighbors?.Millcross?.met && !region.neighbors.Riverbend?.met">Ev · “You’ve met Rowan now. Makes a difference, doesn’t it, knowing who you’re talking to?”</p>
  </section>
</template>

<style scoped>
.ledger { border-left:3px solid #ce9f57; padding:4px 14px; margin:14px 0; background:#e9bb6810 }
.ledger p { margin:5px 0; font-size:17px }
</style>
