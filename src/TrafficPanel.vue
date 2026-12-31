<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowUp, ClipboardList, Headphones, Lightbulb } from '@lucide/vue'
import { online, type Region } from './region.ts'
import { assess, channels, nextWatch } from './network.ts'
import { explain } from './radioReport.ts'
import { places } from './scene/places.ts'
import { mhz } from './radio.ts'
import { localTime } from './schedule.ts'
import { board, nextRound, phase, type Operation } from './traffic.ts'
import Readback from './Readback.vue'
import SignalStrip from './scene/SignalStrip.vue'
import { meetingReceipt, scriptFor, operators, requestIds, requests, stationOf, type RequestId } from './trafficContent.ts'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{act:[action:Operation],controls:[]}>()
const selected = defineModel<RequestId>({required:true})
const tickets = computed(() => board(props.region))
const rule = computed(() => requests[selected.value])
const ticket = computed(() => tickets.value[selected.value])
const stage = computed(() => phase(ticket.value))
const signal = computed(() => assess(props.region.rig,props.region.site,props.region.minute,online(props.region)))
function retune(key:'khz'|'offset'|'tone',event:Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  emit('act',{tune:{[key]:value}})
}
const current = computed(() => ticket.value.messages.at(-1))
const due = computed(() => nextRound(selected.value,ticket.value))
const target = computed(() => stationOf(current.value?.recipient ?? rule.value.from))
const heading = ref<HTMLElement>()
const choices = ref<HTMLButtonElement[]>([])
const status = ref<HTMLElement>()
const phaseHeading = ref<HTMLElement>()
const field = ref<HTMLInputElement | InstanceType<typeof Readback>>()
// Only a newly received signal can start playback. Selecting or loading a ticket stays quiet.
const incoming = ref(false)
const script = computed(() => scriptFor(selected.value,ticket.value.round,ticket.value.messages.length===2))
const intro = computed(() => {
  if (script.value==='gate') return {clip:'gate-ask',text:'Northlight, this is Riverbend. Please relay to Rowan at Millcross.'}
  if (script.value==='seeds') return {clip:'offer',text:'We have seed for Riverbend. Can you bring back their count?'}
})
const receipt = computed(() => {
  const words = [{clip:'rowanAck',text:'Northlight, copy complete.'}]
  if (selected.value === 'gate') words.push({clip:'thanks',text:meetingReceipt})
  return words
})
const monitor = ref('')
const outgoing = computed(() => stage.value === 'recorded' || (stage.value === 'accepted' && rule.value.directOnly))
// An imported checkpoint can predate discovery of the selected request.
watch(tickets, next => {
  if (!next[selected.value].found) selected.value = 'seeds'
},{immediate:true})
watch([stage,selected,() => props.region.rig,() => props.region.minute,() => props.region.site], () => { monitor.value = '' })
const labels = {
  available:'Available', accepted:'Ready to receive', received:'Received', recorded:'Copy verified',
  sent:'Awaiting acknowledgment',complete:'Confirmed',undiscovered:'Off the log',
}
const headingText = computed(() => labels[stage.value])
const call = computed(() => target.value + ', this is Northlight. Traffic from '
  + stationOf(current.value!.origin) + '.')
defineExpose({focus:() => heading.value?.focus()})

async function listen() {
  const s = signal.value
  monitor.value = s.heard ? s.station + ' heard on this channel.' : explain(s)
  emit('act','monitor')
  if (outgoing.value) return
  await nextTick()
  choices.value.find(button => button.value === 'landing')?.focus()
}

async function act(op:'hint'|'accept'|'receive'|'record'|'send'|'ack'|'repeat'|'reveal'|'clarify') {
  const before = stage.value
  incoming.value = ['receive','ack','clarify','reveal'].includes(op)
  emit('act',{request:selected.value,op})
  await nextTick()
  incoming.value = false
  if ((before !== stage.value || op === 'clarify' || op === 'reveal') && field.value) {
    if (before === stage.value && !current.value?.rx?.recovery) status.value?.focus()
    else field.value.focus()
  }
  else if (op === 'accept' || op === 'repeat') phaseHeading.value?.focus()
  else if (stage.value==='complete') {
    status.value?.focus({preventScroll:true})
    phaseHeading.value?.scrollIntoView({block:'center'})
  }
  else status.value?.focus()
}
function write(text:string) {
  emit('act',{request:selected.value,op:'write',text})
}
</script>

<template>
  <section class="desk" aria-labelledby="traffic-title">
    <div class="row">
      <h2 id="traffic-title" ref="heading" tabindex="-1"><ClipboardList /> Messages That Matter</h2>
      <button v-if="stage!=='recorded'" class="quiet" @click="emit('controls')"><ArrowUp /> Station controls</button>
    </div>
    <div class="requests">
      <button v-for="id in requestIds.filter(id => tickets[id].found)" :key="id" ref="choices" :value="id"
        :aria-pressed="selected === id" @click="selected=id">
        {{ requests[id].title }} <span class="mono">{{ labels[phase(tickets[id])] }}</span>
      </button>
      <button v-if="!tickets.landing.found && !outgoing" @click="listen"><Headphones /> Listen for traffic</button>
    </div>
    <template v-if="!tickets.landing.found && !outgoing">
      <p class="muted">Listen on either Riverbend channel for landing traffic, or ask during a call.</p>
      <p v-if="monitor" role="status">{{ monitor }}</p>
    </template>
    <div class="sheet">
      <header class="site-banner" :style="{backgroundImage:'linear-gradient(90deg,#08151df7,#08151d26 85%), url('+places[region.site].art+')'}">
        <span class="mono">{{ rule.title }}<template v-if="selected!=='gate'"> · Round {{ ticket.round }}</template></span>
        <h3 ref="phaseHeading" tabindex="-1">{{ headingText }}</h3>
        <span class="mono">{{ region.site }} · {{ mhz(region.rig.khz) }} {{ region.rig.mode }} · {{ localTime(region.minute) }}</span>
      </header>
      <div v-if="stage!=='available' && stage!=='complete'" class="desk-controls">
        <label>Desk channel
          <select :value="region.rig.khz" @change="retune('khz',$event)">
            <option v-if="!channels.some(c=>c.khz===region.rig.khz)" :value="region.rig.khz">{{ mhz(region.rig.khz) }}</option>
            <option v-for="c in channels" :key="c.khz" :value="c.khz">{{ c.via ? 'Alder' : c.station }} {{ mhz(c.khz) }}</option>
          </select>
        </label>
        <label>TX offset
          <select :value="region.rig.offset" @change="retune('offset',$event)">
            <option value="0">Simplex</option><option value="-600">−600 kHz</option><option value="600">+600 kHz</option>
          </select>
        </label>
        <label v-if="signal.via">Access tone
          <select :value="region.rig.tone" @change="retune('tone',$event)">
            <option value="0">Off</option><option value="88.5">88.5 Hz</option><option value="100">100 Hz</option>
          </select>
        </label>
        <button @click="emit('act','wait')">Next watch · {{ localTime(nextWatch(signal,region.minute)) }}</button>
        <span class="mono" aria-live="polite">{{ signal.reason==='contact' ? 'Path open' : signal.heard ? 'Receiving only' : 'No readable signal' }} · {{ localTime(region.minute) }}</span>
      </div>
      <p v-if="stage === 'available'">{{ rule.offer }}</p>
      <p v-else-if="stage === 'accepted'">
        {{ operators[rule.from].name }} at {{ target }} has traffic for {{ stationOf(rule.to) }}.
        {{ rule.directOnly ? 'Establish a two-way simplex link for the landing crew.' : 'Listen for the message on their watch.' }}
      </p>
      <template v-if="current">
        <p class="address">{{ operators[current.origin].name }} · {{ stationOf(current.origin) }} → {{ operators[current.recipient].name }} · {{ target }}</p>
        <span class="mono">Received · {{ mhz(current.received.khz) }} MHz · {{ localTime(current.received.minute) }}</span>
        <Readback v-if="stage==='received'" ref="field" :key="script" :script="script" :draft="ticket.draft" :rx="current.rx"
          :incoming="incoming" :intro="intro" :speaker="operators[current.origin].name"
          @write="write" @clarify="act('clarify')" @reveal="act('reveal')" @record="act('record')" />
        <SignalStrip v-else-if="stage==='complete'" :incoming="incoming" speaker="Rowan Hale" :phrases="receipt" />
        <blockquote v-else>{{ current.content }}</blockquote>
        <p v-if="stage === 'recorded' || stage === 'sent'">“{{ call }} {{ stage === 'sent' ? current.copy?.text : ticket.draft }}. Over.”</p>
      </template>
      <p v-if="outgoing && monitor" role="status">{{ monitor }}</p>
      <form v-if="stage === 'recorded'" @submit.prevent="monitor ? act('send') : listen()">
        <label for="message-copy">Outgoing text</label>
        <input id="message-copy" ref="field" type="text" autocomplete="off" :spellcheck="false"
          maxlength="90" :value="ticket.draft" @input="write(($event.target as HTMLInputElement).value)" aria-describedby="traffic-result">
        <div class="actions">
          <button type="button" class="quiet" @click="emit('controls')"><ArrowUp /> Station controls</button>
          <button class="primary">{{ monitor ? 'Call and relay' : 'Listen on desk channel' }}</button>
        </div>
      </form>
      <button v-if="stage === 'available'" class="primary" @click="act('accept')">Accept request</button>
      <button v-if="stage === 'accepted'" class="primary" @click="outgoing && !monitor ? listen() : act('receive')">
        {{ !rule.directOnly ? 'Receive message' : monitor ? 'Check in direct' : 'Listen on desk channel' }}
      </button>
      <button v-if="stage === 'sent'" class="primary" @click="act('ack')">Request acknowledgment</button>
      <div id="traffic-result" ref="status" tabindex="-1" aria-live="polite" v-show="ticket.notice || ticket.guided">
        <span v-if="ticket.notice" class="sr">{{ headingText }}</span>
        <p v-if="ticket.notice" :class="stage === 'complete' ? 'live' : 'feedback'">{{ stage==='complete' && selected==='gate' ? 'Meeting point confirmed by Millcross.' : ticket.notice }}</p>
        <p v-if="ticket.guided && stage !== 'complete'">{{ rule.hint }}</p>
      </div>
      <button v-if="ticket.accepted && !ticket.guided && stage !== 'complete'" class="quiet" @click="act('hint')"><Lightbulb /> Show traffic hint · guided</button>
      <template v-if="due">
        <button v-if="region.minute >= due" @click="act('repeat')">Take next request</button>
        <p v-else class="mono">More traffic from {{ stationOf(rule.from) }} · {{ localTime(due) }}</p>
      </template>
    </div>
    <p class="muted">Fictional station IDs and watches. The logbook keeps your traffic and receipts.</p>
  </section>
</template>

<style scoped>
.desk-controls { display:flex; flex-wrap:wrap; align-items:end; gap:6px }
.desk-controls label { display:grid; flex:auto; font:500 14px var(--mono); gap:3px }
.desk-controls select { padding:6px; width:100% }
.desk-controls span { align-self:center; color:var(--green) }
.desk,.sheet,form { display:grid; gap:12px; min-width:0; overflow-wrap:anywhere }
.desk { border-block:1px solid #48616b; padding-block:18px }
h2 svg,.address { color:var(--green) }
header { background-size:cover; background-position:center 9%; padding:15px; text-shadow:0 2px 3px #000; border-radius:5px }
header .mono { color:#ffe0a9; background:#091922a6; padding:2px }
h3 { font-size:28px; margin:4px 0 }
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
