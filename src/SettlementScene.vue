<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Map, Footprints } from '@lucide/vue'
import emptyCrates from './art/empty-crates.webp'
import WorldScene from './scene/WorldScene.vue'
import SignalStrip from './scene/SignalStrip.vue'
import type { Target } from './scene/places.ts'
import type { Region } from './region.ts'
import { localTime } from './schedule.ts'
import { landingProof, nextCart, town } from './settlementRecord.ts'
import { settle, journeyTime, type Destination, type VisitAction } from './neighbors.ts'
import { cartState, routePlan, encounter, visits, collection, type Inspection } from './encounters.ts'
import SettlementLog from './SettlementLog.vue'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{change:[region:Region],map:[],travel:[to:Destination]}>()
const here = computed(() => town(props.region)!)
const story = computed(() => visits[here.value])
const n = computed(() => props.region.neighbors!)
const job = computed(() => collection(props.region))
const cart = computed(() => cartState(props.region))
const plan = computed(() => routePlan(props.region))
const mark = computed(() => n.value.receipt ? '4 ✓' : n.value.loaded ? '4 →' : cart.value==='missed' ? '4 ?' :
  n.value.booking ? '12:00' : '4 · HOLD')
const object = ref<Inspection>()
const response = ref('')
const line = computed(() => object.value && encounter(props.region,object.value))
const sheet = ref<HTMLElement>()
const highlight = computed(() => {
  if (!n.value[here.value]?.met) return 'person'
  if (here.value === 'Millcross' && !n.value.proposed) return !n.value.tally ? 'tally' : !n.value.tags ? 'tags' : 'person'
  if (here.value === 'Riverbend' && cart.value === 'arrived') return 'dock'
  return 'tally'
})

function inspect(id:Target) {
  if (id === 'map') return emit('map')
  response.value = ''
  if (id === 'agreement') object.value = 'ledger'
  if (id === 'tags' || id === 'tally') emit('change',settle(props.region,id))
  if (id === 'person' || id === 'set' || id === 'tags' || id === 'tally' || id === 'dock') object.value = id
  nextTick(() => sheet.value?.scrollIntoView({block:'nearest'}))
}

function act(action:VisitAction,reply='') {
  response.value = reply
  emit('change',settle(props.region,action))
  nextTick(() => sheet.value?.focus({preventScroll:true}))
}
</script>

<template>
  <main class="wrap exploring town">
    <WorldScene :place="here" :minute="region.minute" :highlight="highlight" @use="inspect">
      <template #name><h2 tabindex="-1">{{ here }} · {{ here==='Millcross' ? 'Mill stores' : 'Landing' }}</h2></template>
      <template #layers>
        <span v-if="n.proposed" class="chalk" aria-hidden="true">{{ mark }}</span>
        <img v-if="here==='Millcross' && n.loaded" class="collected" :src="emptyCrates" alt="Both crates stand empty after the pickup.">
      </template>
    </WorldScene>
    <section ref="sheet" class="speech" tabindex="-1" :aria-label="story.title">
      <div class="eyebrow">{{ story.title }}</div>
      <p v-if="!line" role="status">{{ story.arrival }}</p>
      <template v-else-if="object==='person'">
        <SignalStrip v-if="line.clip && !response" :speaker="story.speaker" kind="room" incoming :phrases="[{text:line.text,clip:line.clip}]" />
        <p v-else role="status"><strong>{{ story.speaker }}</strong> · “{{ response || line.text }}”</p>
        <div class="actions">
          <button v-for="reply in line.replies" :key="reply.id" @click="act(reply.id,reply.line)">{{ reply.label }}</button>
          <button v-if="response" @click="response=''">Keep talking</button>
        </div>
      </template>
      <p v-else role="status">{{ line.text }}</p>
      <SettlementLog v-if="object==='tally' || object==='ledger'" :region="region" />
      <div v-if="here==='Millcross' && n.Millcross?.met && !response" class="actions">
        <button v-if="!n.tally" @click="inspect('tally')">Check public tally</button>
        <button v-else-if="!n.tags" @click="inspect('tags')">Check blue tags</button>
        <button v-else-if="!n.proposed" class="primary" @click="act('propose'); object='person'">Offer the mill yard for loading</button>
        <button v-else-if="n.deferred" @click="act('resume')">Resume collection check</button>
        <button v-else-if="!n.booking" @click="act('defer'); object='person'">Leave it pending</button>
        <button v-if="cart==='scheduled'" class="primary" @click="act('wait-cart')">Wait for the cart · {{ localTime(n.booking!.at) }}</button>
        <button v-if="cart==='ready'" class="primary" @click="act('load'); object='tags'">Witness four bags loaded</button>
      </div>
      <template v-if="here==='Riverbend'">
        <button v-if="object==='dock' && cart==='arrived'" class="primary" @click="act('receipt')">Verify four against the signed tally</button>
        <div v-if="n.Riverbend?.met && !response && (object==='person' || object==='tally')" class="actions">
          <button v-if="cart==='pending' || cart==='missed'" class="primary" @click="act('book','I’ve put the crew down for noon tomorrow. Mill yard, four bags.')">
            {{ cart==='missed' ? 'Reschedule' : 'Confirm' }} mill cart · {{ localTime(nextCart(region.minute)) }}
          </button>
          <button v-if="!n.plan" @click="act('plan')">Plan a fallback with Nia</button>
          <template v-else-if="!n.filed">
            <button v-if="landingProof(region) && !n.fallback" @click="act('use-log')">Use the original direct landing check</button>
            <button v-if="n.fallback || n.limit" @click="act('file')">{{ n.fallback ? 'Agree to try simplex next watch' : 'File limitation and keep Alder' }}</button>
          </template>
          <button v-else-if="!n.fallback" @click="act('retry')">Reopen the direct check</button>
          <button v-else-if="!n.second" @click="act('second','You’ve given me one position. Can you hear us from the other one too?')">A Second Pair of Ears · Check another position</button>
        </div>
        <p v-if="n.plan && object!=='tally'" role="status">{{ n.second ? (n.other ? 'Both positions checked.' : 'Try simplex from the other position.') : plan.note }}</p>
      </template>
      <p v-if="n.proposed && object!=='tally' && object!=='ledger'" class="live" role="status">{{ job.note }}</p>
      <div class="actions">
        <button @click="emit('map')"><Map /> Plan next trip</button>
        <button @click="emit('travel','Northlight')"><Footprints /> Return to Northlight · {{ journeyTime(region,'Northlight') }} min</button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.town .speech { background:linear-gradient(115deg,#332a21,#161d20 85%); padding:18px clamp(16px,3vw,40px) }
.speech .eyebrow { margin-bottom:10px }
.town button { min-height:44px }
.town :deep(.signal) { padding:0; background:none; box-shadow:none; border:none; color:#ffecc7 }
.town :deep(.signal .caption p) { min-height:0; font:italic clamp(19px,1.75vw,24px)/1.35 Georgia,serif }
.town :deep(.signal .active) { background:transparent; color:inherit; box-shadow:none }
.town :deep(.signal .actions) { margin:0 }
.collected { position:absolute; left:0; bottom:0; width:34.76%; height:53.27%; pointer-events:none;
  mask-image:linear-gradient(transparent,black 12%),linear-gradient(to left,transparent,black 4%); mask-composite:intersect }
.Night .collected { filter:brightness(.66) }
.Evening .collected { filter:sepia(.28) brightness(.83) }
.town strong { color:var(--gold) }
.chalk { position:absolute; white-space:nowrap; color:#fff7d4; font:600 clamp(8px,1.4vw,20px) var(--mono); left:60%; top:18%; transform:translate(-50%,-50%) rotate(-4deg); pointer-events:none }
.Riverbend .chalk { left:93%; top:28%; background:#221e18ce }
</style>
