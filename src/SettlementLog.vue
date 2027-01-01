<script setup lang="ts">
import { computed } from 'vue'
import { status } from './quarry.ts'
import { note } from './service.ts'
import { signed } from './toolkit/book.ts'
import { explain } from './radioReport.ts'
import { landingProof } from './settlementRecord.ts'
import { routePlan, collection } from './encounters.ts'
import { exchangeTime } from './echoRecord.ts'
import { localTime } from './schedule.ts'
import type { Region } from './region.ts'

const props = defineProps<{region:Region}>()
const n = computed(() => props.region.neighbors)
const plan = computed(() => routePlan(props.region))
const job = computed(() => collection(props.region))
</script>

<template>
  <section v-if="exchangeTime(region)" class="ledger">
    <template v-if="region.quarry?.stores && region.view!=='Riverbend'">
      <h3>Millcross test box · M1</h3>
      <p>{{ status(region) }}</p>
      <p>{{ note('stores',region.quarry.stores) }}</p>
      <p v-if="region.quarry.reported">Reported unfinished · {{ localTime(region.quarry.reported) }}</p>
      <p v-if="region.quarry.collected">Collected · {{ localTime(region.quarry.collected) }}</p>
      <p v-if="region.quarry.received">Signed at Millcross · {{ localTime(region.quarry.received) }}</p>
      <p v-if="region.quarry.ben">Ben’s method · B2 · {{ note('ben',region.quarry.ben) }}</p>
    </template>
    <h3>{{ job.title }} · {{ job.status }}</h3>
    <p>6 offered · 4 requested · 2 retained at Millcross</p>
    <p>Agreement acknowledged · {{ localTime(exchangeTime(region)!) }}</p>
    <p v-if="n?.proposed">Mill yard proposed · {{ localTime(n.proposed) }}</p>
    <p v-if="n?.booking">Slot confirmed by {{ n.booking.by==='radio' ? 'readback' : 'Nia at the landing' }} · {{ localTime(n.booking.at) }}</p>
    <p v-if="signed(region)">The North Landing hold belongs to the watch log. This cart uses the mill yard.</p>
    <p v-if="n?.loaded">Witnessed pickup · {{ localTime(n.loaded) }}</p>
    <p v-if="n?.receipt" class="live">Delivery verified · Landing tally · {{ localTime(n.receipt) }}</p>
    <p v-else>Delivery unverified{{ n?.loaded ? '' : ' · No witnessed pickup' }}</p>
    <p>{{ job.note }}</p>
    <h3>{{ plan.title }} · {{ plan.status }}</h3>
    <p v-if="region.relay">Via Alder · Two-way from {{ region.relay.site }} · {{ localTime(region.relay.minute) }}</p>
    <p v-if="landingProof(region)">Original landing watch · Direct from {{ landingProof(region)!.site }}. Loading instructions alone don’t confirm pickup.</p>
    <p v-if="n?.limit">Direct check · {{ n.limit.site }} · {{ localTime(n.limit.minute) }} · {{ explain({station:'Riverbend',via:false,reason:n.limit.reason}) }}</p>
    <p v-for="check in [n?.fallback,n?.other].filter(Boolean)" :key="check!.site">Simplex confirmed · {{ check!.site }} · {{ localTime(check!.minute) }}</p>
    <p>{{ plan.note }}</p>
    <p v-if="n?.second">A Second Pair of Ears · {{ n.other ? 'Both positions checked.' : 'Try the other position on simplex.' }}</p>
    <p v-if="n?.Millcross?.met && region.view==='shack'">Ev · “You’ve met Rowan now. Makes a difference, doesn’t it, knowing who you’re talking to?”</p>
  </section>
</template>

<style scoped>
.ledger { border-left:3px solid #ce9f57; padding:4px 14px; margin:14px 0; background:#e9bb6810 }
.ledger p { margin:5px 0; font-size:17px }
</style>
