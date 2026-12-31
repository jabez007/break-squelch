<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { assess, riverbend } from './network.ts'
import { dispatch } from './traffic.ts'
import { online, type Region } from './region.ts'
import { canAsk, currentSlip, needsCheck, operateVisit, type ContactAction } from './settlementRadio.ts'
import { explain } from './radioReport.ts'
import { localTime } from './schedule.ts'
import { nextCart } from './settlementRecord.ts'
import Readback from './Readback.vue'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{change:[r:Region]}>()
const slip = computed(() => currentSlip(props.region))
const n = computed(() => props.region.neighbors!)
const notice = ref('')
const listened = ref(false)
watch([() => props.region.minute,() => props.region.rig],() => {
  notice.value = ''
  listened.value = false
})
const incoming = ref(false)
const copy = ref<InstanceType<typeof Readback>>()
const reset = ref<HTMLElement>()

function listen() {
  const r = props.region
  const signal = assess(r.rig,r.site,r.minute,online(r))
  listened.value = signal.station === 'Riverbend' && (signal.heard || signal.reason === 'weak-rx')
  notice.value = signal.station !== 'Riverbend' ? 'This is the Millcross channel. Try Riverbend direct or Alder output.'
    : signal.heard ? 'Riverbend · “Listening for calls. Over.”' : explain(signal)
  emit('change',dispatch(r,'monitor'))
  if (listened.value) nextTick(() => reset.value?.focus())
}

function result(action:ContactAction,r:Region,next:Region) {
  if (action === 'guide') return 'Guided reveal. Read it back over a working path.'
  if (typeof action === 'object') return ''
  const signal = assess(r.rig,r.site,r.minute,online(r))
  if (action === 'probe') {
    if (r.rig.khz !== riverbend) return 'Choose Riverbend direct. A repeater call uses the same relay we’re planning to do without.'
    if (n.value.fallback?.site === r.site) return 'Already checked here. Take the rig to the other position.'
    if (signal.reason !== 'contact') return explain(signal)+(next.neighbors?.limit !== n.value.limit ? ' You can retry or report the result at the landing.' : ' The check is still pending.')
    return n.value.second ? 'Nia · “I hear you there too. That gives us two positions.”' : 'Riverbend confirmed simplex. Review the fallback with Nia at the landing.'
  }
  if (signal.station !== 'Riverbend') return 'Choose Riverbend or Alder output. Listen for Nia.'
  if (signal.reason !== 'contact') return explain(signal)
  return ''
}

async function act(action:ContactAction) {
  const r = props.region
  const next = operateVisit(r,action)
  notice.value = result(action,r,next)
  if (action==='confirm' && !notice.value) notice.value = next.neighbors?.booking
    ? 'Nia · “That’s right. I’ve got the crew down for it.” Meet the cart at Millcross · '+localTime(next.neighbors.booking.at)
    : 'No agreement yet. Check the count, place and time. Request a repeat for any gaps.'
  incoming.value = next!==r && (action==='ask' || action==='repeat' || action==='guide')
  emit('change',next)
  await nextTick()
  if (incoming.value) copy.value?.focus()
  else if (typeof action==='string') reset.value?.focus()
}
</script>

<template>
  <section v-if="canAsk(region) || needsCheck(n) || notice" class="dispatch" aria-label="Riverbend dispatch">
    <h3>Riverbend · Nia Serrano</h3>
    <p v-if="needsCheck(n)">{{ n.second ? 'A Second Pair of Ears · Try the other operating position.' : 'Two Routes, One Promise · Test the path without Alder.' }}</p>
    <p ref="reset" tabindex="-1" role="status">{{ notice }}</p>
    <button v-if="!listened && (needsCheck(n) || (canAsk(region) && !slip))" @click="listen">Listen for Riverbend</button>
    <div v-if="listened" class="actions">
      <button v-if="needsCheck(n)" @click="act('probe')">Identify and test fallback</button>
      <button v-if="canAsk(region) && !slip" @click="act('ask')">Identify and ask for a mill cart</button>
    </div>
    <template v-if="canAsk(region) && slip">
      <p>Riverbend crew · Day {{ Math.floor(nextCart(slip.minute)/1440)+1 }}. Confirm before midnight or ask for a fresh slot.</p>
      <p v-if="n.cartHelp==='guided'" class="feedback">Guided copy · The reveal stays on this job if you reschedule.</p>
      <Readback ref="copy" script="cart" speaker="Nia · Riverbend" :rx="slip.rx" :incoming="incoming"
        :draft="slip.draft" @write="act({write:$event})" @clarify="act('repeat')" @reveal="act('guide')" @record="act('confirm')" />
    </template>
  </section>
</template>

<style scoped>
.dispatch { display:grid; gap:10px; padding:14px; border:1px solid #a88954; background:#142129; min-width:0 }
button { min-height:44px }
p:empty { margin:0 }
</style>
