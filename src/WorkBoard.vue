<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import SettlementLog from './SettlementLog.vue'
import { X } from '@lucide/vue'
import { appointment, experience, nextMorning, reasons, type Identity, type HomeAction } from './home.ts'
import { millRequest } from './mornings.ts'
import { localTime } from './schedule.ts'
import { board, phase } from './traffic.ts'
import { requests, requestIds, type RequestId } from './trafficContent.ts'
import type { Region } from './region.ts'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{ act:[action:HomeAction|'radio'], traffic:[id:RequestId] }>()
const mic = ref<HTMLButtonElement>()
const undo = ref<HTMLButtonElement>()
async function changeRound(action:'join'|'keep'|'postpone') {
  emit('act',action)
  await nextTick()
  const target = action==='postpone' ? undo : mic
  target.value?.focus()
}
const sheet = ref<HTMLDialogElement>()
const visible = ref(false)
const profile = ref<Identity>({name:''})
const booking = computed(() => appointment(props.region))
const tickets = computed(() => board(props.region))
function show() {
  profile.value = {...(props.region.home?.identity ?? {name:''})}
  sheet.value?.showModal()
  visible.value = true
}
function save() {
  emit('act',{identity:{...profile.value,name:profile.value.name.trim()}})
  sheet.value?.close()
}
defineExpose({show,visible})
</script>

<template>
  <dialog ref="sheet" @close="visible=false" aria-labelledby="board-title">
    <div class="row">
      <h2 id="board-title">Northlight work board</h2>
      <button aria-label="Close board" @click="sheet?.close()"><X /></button>
    </div>
    <section class="slip">
      <strong>Millcross · Rowan Hale</strong>
      <p role="status">{{ booking.ready ? 'Listening now' : 'Next check-in' }} · {{ localTime(booking.at) }}</p>
      <p>146.520 MHz FM, simplex. Ten minutes every half hour during the morning round. If we miss each other, try the next window.</p>
      <p v-if="region.home?.identity?.experience==='New'">Choose Millcross on the rig. Simplex means no transmit offset. Listen before calling.</p>
      <p v-if="region.home?.checkIn">Last check-in · {{ localTime(region.home.checkIn) }}</p>
      <div class="actions">
        <button :disabled="booking.ready" @click="changeRound('join')">Wait for check-in</button>
        <button ref="mic" class="primary" @click="sheet?.close(); emit('act','radio')">Take the mic</button>
        <button :disabled="booking.deferred" @click="changeRound('postpone')">Defer to {{ localTime(nextMorning(booking.normal)) }}</button>
        <button v-if="booking.deferred" ref="undo" @click="changeRound('keep')">{{ booking.today ? 'Keep today’s call' : 'Keep original call' }}</button>
      </div>
    </section>
    <p v-if="millRequest(region)">Mill floor check · Rowan needs to hear how the set carries over the machinery. Call during this morning’s round.</p>
    <p>Ev · “Here we use 146.520 for the round. In the US that’s the national FM simplex calling frequency. Make contact, then move routine traffic to a clear simplex channel.”</p>
    <button @click="sheet?.close(); emit('act','rest')">Rest until {{ localTime(nextMorning(region.minute)) }}</button>
    <template v-if="region.completedAt">
      <SettlementLog :region="region" />
      <h3>Traffic slips</h3>
      <template v-for="id in requestIds" :key="id">
        <button v-if="tickets[id].found" @click="sheet?.close(); emit('traffic',id)">
          {{ requests[id].title }} · {{ phase(tickets[id]) }}
        </button>
      </template>
      <p v-if="!tickets.landing.found">Listen for the landing crew on Riverbend’s channel.</p>
    </template>
    <form @submit.prevent="save">
      <h3>Your page in the log</h3>
      <p>Ev slides her pencil across the desk. “What keeps you here?”</p>
      <label>Nickname <input v-model="profile.name" maxlength="32" autocomplete="off"></label>
      <label>Reason to stay
        <select v-model="profile.reason"><option :value="undefined">Leave blank</option>
          <option v-for="(label,id) in reasons" :key="id" :value="id">{{ label }}</option>
        </select>
      </label>
      <label>Radio and electronics
        <select v-model="profile.experience"><option :value="undefined">Leave blank</option>
          <option v-for="level in experience" :key="level">{{ level }}</option>
        </select>
      </label>
      <p>Optional. Included in your local save and exported files. You can change this anytime.</p>
      <button type="submit">Sign your page</button>
    </form>
  </dialog>
</template>

<style scoped>
dialog { margin-block:3vh auto; max-height:94dvh }
.slip { background:repeating-linear-gradient(#ede2be 0 26px,#cccaac 26px 27px); padding:16px; margin:18px 0; color:#233437; box-shadow:2px 5px 0 #0b151c }
.slip strong { font:700 24px var(--title) }
.slip p { margin:5px 0; line-height:27px }
.slip button:not(.primary) { color:#fff0cd }
.slip button:focus-visible { outline-color:#00536e }
.slip .actions { display:grid; gap:4px; margin-top:12px }
.slip button:disabled { opacity:.75 }
button { margin:3px 0 }
label { display:grid; gap:4px; margin-bottom:12px }
input,select { font:inherit; background:#101b24; border:1px solid #758896; border-radius:4px; padding:8px; min-width:0; min-height:44px }
</style>
