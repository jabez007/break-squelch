<script setup lang="ts">
import type { Region } from './region.ts'
import { board, phase } from './traffic.ts'
import { requestIds, requests, stationOf, operators } from './trafficContent.ts'
import { curriculum, demonstrations } from './trafficPractice.ts'
import { supportLabels } from './learning.ts'
import { localTime } from './schedule.ts'
import { mhz } from './radio.ts'
import { computed } from 'vue'

const props = defineProps<{region:Region}>()
const tickets = computed(() => board(props.region))
</script>

<template>
  <h3>Traffic log · {{ curriculum }}</h3>
  <template v-for="id in requestIds" :key="id">
    <section v-if="tickets[id].found" class="entry">
      <h3>{{ requests[id].title }} · {{ phase(tickets[id]) }}</h3>
      <p v-if="tickets[id].first || phase(tickets[id]) === 'complete'" class="live">{{ requests[id].outcome }}</p>
      <template v-for="(batch,index) in [tickets[id].first,tickets[id].messages]" :key="index">
        <div v-for="m in batch" :key="m.origin">
          <strong>Round {{ index ? tickets[id].round : 1 }} · {{ operators[m.origin].name }} to {{ operators[m.recipient].name }}</strong>
          <p>{{ m.content }}</p>
          <div class="mono">Received · {{ localTime(m.received.minute) }} · {{ stationOf(m.origin) }} · {{ mhz(m.received.khz) }} MHz</div>
          <div v-if="m.rx?.recovery" class="mono">
            {{ m.rx.recovery.kind==='guide' ? 'Guided reveal' : 'Repeat · '+mhz(m.rx.recovery.khz)+' MHz' }} · {{ localTime(m.rx.recovery.minute) }}
          </div>
          <div v-if="m.copy" class="mono">Recorded · {{ localTime(m.copy.minute) }}</div>
          <div v-if="m.sent" class="mono">Sent · {{ localTime(m.sent.minute) }} · {{ stationOf(m.recipient) }} · {{ mhz(m.sent.khz) }} MHz</div>
          <div v-if="m.ack" class="mono">Acknowledged · {{ localTime(m.ack.minute) }}</div>
          <p v-for="d in demonstrations(id,m)" :key="d.note">
            <strong>{{ d.group }} · {{ supportLabels[d.support] }}</strong><br>{{ d.note }}
          </p>
        </div>
      </template>
    </section>
  </template>
</template>
