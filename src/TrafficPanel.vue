<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowUp, ClipboardList, Headphones, Lightbulb } from '@lucide/vue'
import { online, type Region } from './region.ts'
import { assess } from './network.ts'
import { explain } from './radioReport.ts'
import { localTime } from './schedule.ts'
import { board, nextRound, phase, type Operation } from './traffic.ts'
import { operators, requestIds, requests, stationOf, type RequestId } from './trafficContent.ts'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{act:[action:Operation],controls:[]}>()
const selected = defineModel<RequestId>({required:true})
const tickets = computed(() => board(props.region))
const rule = computed(() => requests[selected.value])
const ticket = computed(() => tickets.value[selected.value])
const stage = computed(() => phase(ticket.value))
const current = computed(() => ticket.value.messages.at(-1))
const due = computed(() => nextRound(selected.value,ticket.value))
const target = computed(() => stationOf(current.value?.recipient ?? rule.value.from))
const heading = ref<HTMLElement>()
const choices = ref<HTMLButtonElement[]>([])
const status = ref<HTMLElement>()
const phaseHeading = ref<HTMLElement>()
const field = ref<HTMLInputElement>()
const monitor = ref('')
// An imported checkpoint can predate discovery of the selected request.
watch(tickets, next => {
  if (!next[selected.value].found) selected.value = 'seeds'
},{immediate:true})
watch([() => props.region.rig,() => props.region.minute], () => { monitor.value = '' })
const labels = {
  available:'Available', accepted:'Ready to receive', received:'Received', recorded:'Copy verified',
  sent:'Awaiting acknowledgment',complete:'Confirmed',undiscovered:'Off the log',
}
const headingText = computed(() => labels[stage.value])
const call = computed(() => target.value + ', this is Northlight. Traffic from '
  + stationOf(current.value!.origin) + '.')
defineExpose({focus:() => heading.value?.focus()})

async function listen() {
  const r = props.region
  const s = assess(r.rig,r.site,r.minute,online(r))
  monitor.value = s.heard ? s.station + ' heard. No new requests here.' : explain(s)
  emit('act','monitor')
  await nextTick()
  choices.value.find(button => button.value === 'landing')?.focus()
}

async function act(op:'hint'|'accept'|'receive'|'record'|'send'|'ack'|'repeat') {
  const before = stage.value
  emit('act',{request:selected.value,op})
  await nextTick()
  if (before !== stage.value && field.value) field.value.focus()
  else if (op === 'accept' || op === 'repeat') phaseHeading.value?.focus()
  else status.value?.focus()
}
function write(event:Event) {
  emit('act',{request:selected.value,op:'write',text:(event.target as HTMLInputElement).value})
}
</script>

<template>
  <section class="desk" aria-labelledby="traffic-title">
    <div class="row">
      <h2 id="traffic-title" ref="heading" tabindex="-1"><ClipboardList /> Messages That Matter</h2>
      <button class="quiet" @click="emit('controls')"><ArrowUp /> Station controls</button>
    </div>
    <div class="requests">
      <button v-for="id in requestIds.filter(id => tickets[id].found)" :key="id" ref="choices" :value="id"
        :aria-pressed="selected === id" @click="selected=id">
        {{ requests[id].title }} <span class="mono">{{ labels[phase(tickets[id])] }}</span>
      </button>
      <button v-if="!tickets.landing.found" @click="listen"><Headphones /> Listen for traffic</button>
    </div>
    <template v-if="!tickets.landing.found">
      <p class="muted">Listen on either Riverbend channel for a second request, or ask during a call.</p>
      <p v-if="monitor" role="status">{{ monitor }}</p>
    </template>
    <div class="sheet">
      <div class="row mono">
        <span>{{ rule.title }} · Round {{ ticket.round }}</span>
        <span>Source · {{ ticket.found }}</span>
      </div>
      <h3 ref="phaseHeading" tabindex="-1">{{ headingText }}</h3>
      <p v-if="stage === 'available'">{{ rule.offer }}</p>
      <p v-else-if="stage === 'accepted'">
        {{ operators[rule.from].name }} at {{ target }} has traffic for {{ stationOf(rule.to) }}.
        {{ rule.directOnly ? 'Establish a two-way simplex link for the landing crew.' : 'Listen for the message on their watch.' }}
      </p>
      <template v-if="current">
        <p class="address">{{ operators[current.origin].name }} · {{ stationOf(current.origin) }} → {{ operators[current.recipient].name }} · {{ target }}</p>
        <p class="mono">{{ localTime(current.received.minute) }} · {{ current.content.split(' ').length }} words</p>
        <blockquote>{{ current.content }}</blockquote>
        <p v-if="stage === 'recorded' || stage === 'sent'">“{{ call }} {{ stage === 'sent' ? current.copy?.text : ticket.draft }}. Over.”</p>
      </template>
      <form v-if="stage === 'received' || stage === 'recorded'" @submit.prevent="act(stage === 'received' ? 'record' : 'send')">
        <label for="message-copy">{{ stage === 'received' ? 'Copy message' : 'Outgoing text' }}</label>
        <input id="message-copy" ref="field" type="text" autocomplete="off" :spellcheck="false"
          maxlength="90" :value="ticket.draft" @input="write" aria-describedby="traffic-result">
        <button class="primary">{{ stage === 'received' ? 'Record copy' : 'Call and relay' }}</button>
      </form>
      <button v-if="stage === 'available'" class="primary" @click="act('accept')">Accept request</button>
      <button v-if="stage === 'accepted'" class="primary" @click="act('receive')">{{ rule.directOnly ? 'Check in direct' : 'Receive message' }}</button>
      <button v-if="stage === 'sent'" class="primary" @click="act('ack')">Request acknowledgment</button>
      <div id="traffic-result" ref="status" tabindex="-1" aria-live="polite" v-show="ticket.notice || ticket.guided">
        <span v-if="ticket.notice" class="sr">{{ headingText }}</span>
        <p v-if="ticket.notice" :class="stage === 'complete' ? 'live' : 'feedback'">{{ ticket.notice }}</p>
        <p v-if="ticket.guided && stage !== 'complete'">{{ rule.hint }}</p>
      </div>
      <button v-if="ticket.accepted && !ticket.guided && stage !== 'complete'" class="quiet" @click="act('hint')"><Lightbulb /> Show traffic hint</button>
      <template v-if="due">
        <button v-if="region.minute >= due" @click="act('repeat')">Take next request</button>
        <p v-else class="mono">More traffic from {{ stationOf(rule.from) }} · {{ localTime(due) }}</p>
      </template>
    </div>
    <p class="muted">Fictional station IDs and watches. The logbook keeps your traffic and receipts.</p>
  </section>
</template>

<style scoped>
.desk,.sheet,form { display:grid; gap:12px; min-width:0; overflow-wrap:anywhere }
.desk { border-block:1px solid #48616b; padding-block:18px }
h2 svg,.address { color:var(--green) }
h3 { font-size:24px }
.requests { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(195px,100%),1fr)); gap:10px }
.requests button { flex-wrap:wrap; gap:5px 10px }
.sheet { padding:clamp(14px,2vw,22px); background:#101e28; border:1px solid #39515d; border-left:4px solid var(--gold); border-radius:6px }
.muted,.mono { color:#b6cad4 }
.muted { font-size:15px }
.sheet button { justify-self:start }
blockquote { margin:0; color:#f7d595; letter-spacing:.05em; font:500 17px/1.55 var(--mono) }
input { min-width:0; width:100%; padding:11px; background:#0a151e; color:white; border:1px solid #7195a8; border-radius:5px; font:500 16px var(--mono) }
.sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
.quiet { padding:5px 0 }
</style>
