<script setup lang="ts">
import SignalStrip from './scene/SignalStrip.vue'
import { computed, nextTick, ref, watchEffect } from 'vue'
import { Check, MapPin, Truck, Archive, Radio, Satellite, NotebookPen } from '@lucide/vue'
import { newCheck } from './homeCheck.ts'
import { localTime } from './schedule.ts'
import { readyToReturn, type Echo } from './echoRecord.ts'
import { tasks } from './echoPractice.ts'
import type { Step } from './echoes.ts'
import InvestigationJournal from './InvestigationJournal.vue'
import WorldScene from './scene/WorldScene.vue'
import type { Target } from './scene/places.ts'
import EchoBench from './EchoBench.vue'

const props = defineProps<{echo:Echo,minute:number,briefing:boolean}>()
const emit = defineEmits<{act:[step:Step]}>()
const away = computed(() => props.echo.view === 'archive')
const canCheck = computed(() => !!props.echo.completedAt && !away.value)
const home = computed(() => props.echo.home ?? newCheck())
const tab = ref<'site'|'packet'|'pass'|'notes'|'check'>('site')
const showNotice = ref(false)
const notice = computed(() => showNotice.value ? props.echo.notice : '')
const goals = computed(() => [
  {title:'File Ev’s log at Northlight',done:props.echo.records.some(r => r.id === 'clue.e09')},
  {title:'Inspect the repair ledger',done:props.echo.records.some(r => r.id === 'clue.e06')},
  ...Object.entries(tasks).map(([key,task]) => ({title:task.title,done:!!props.echo.skills[key as keyof typeof tasks].success})),
  {title:'Classify the dispatch',done:props.echo.records.some(r => r.id === 'clue.e08')},
  {title:'Support two conclusions',done:props.echo.conclusions.length === 2},
])
const heading = ref<HTMLElement>()
const firstVisit = ref(false)
const concealed = computed<Target[]>(() => {
  if (away.value) return props.echo.kit ? ['kit'] : ['packet','pass']
  return props.echo.kit ? ['storage','manual','map'] : ['storage','manual','map','radio','bench']
})
function explore(target:Target) {
  switch (target) {
    case 'kit': case 'ledger': case 'log': return act(target)
    case 'exit': return act(away.value ? 'return' : 'visit')
    case 'notes': return select('notes')
    case 'radio': case 'packet': return select('packet')
    case 'bench': case 'pass': return select('pass')
    default:
      showNotice.value = false
      document.querySelector<HTMLElement>('.field .speaker')?.focus()
  }
}
function select(next:typeof tab.value) {
  tab.value = next
  void nextTick(() => heading.value?.focus())
  showNotice.value = false
}
watchEffect(() => {
  if (tab.value === 'check' && !canCheck.value) select('site')
  if ((tab.value === 'packet' || tab.value === 'pass') && !props.echo.kit) select('site')
})

async function act(step:Step) {
  firstVisit.value = step==='visit' && !props.echo.visited
  const before = document.activeElement
  showNotice.value = true
  if (step === 'visit') tab.value = 'site'
  emit('act',step)
  await nextTick()
  if (step === 'visit') {
    firstVisit.value = false
    heading.value?.focus()
    heading.value?.scrollIntoView({block:'start'})
  } else if (step === 'ledger' || step === 'log' || step === 'kit') document.getElementById('field-result')?.focus()
  else if (before && !before.isConnected && document.activeElement === document.body) {
    document.getElementById('field-result')?.focus()
  }
}
</script>

<template>
  <main class="wrap field" :class="{exploring:tab==='site'}">
    <article>
      <WorldScene v-if="tab==='site'" :key="echo.view" :place="away ? 'Bellweather' : 'Northlight'" :minute="minute"
        :exit-label="away ? 'Hall to Northlight · 45 min' : 'Trailhead to Bellweather · 45 min'"
        :hidden="concealed" :highlight="away ? echo.kit ? 'packet' : 'kit' : 'log'" :live="!away || echo.kit" @use="explore">
        <template #name>
          <h1 ref="heading" tabindex="-1">Echoes of Yesterday</h1>
          <strong>{{ away ? 'Bellweather Station' : 'Northlight Shack' }} · </strong>
        </template>
      </WorldScene>
      <section class="instrument">
        <div v-if="tab!=='site'" class="row">
          <span class="eyebrow"><MapPin />{{ away ? 'Bellweather Station' : 'Northlight Shack' }}</span>
          <span class="mono">{{ localTime(minute) }}</span>
        </div>
        <h1 v-if="tab!=='site'" ref="heading" tabindex="-1">Echoes of Yesterday</h1>
        <div class="actions">
          <button :aria-pressed="tab==='site'" @click="select('site')"><Archive /> {{ away ? 'Records room' : 'Ev’s desk' }}</button>
          <template v-if="echo.kit">
            <button :aria-pressed="tab==='packet'" @click="select('packet')"><Radio /> Packet bench</button>
            <button :aria-pressed="tab==='pass'" @click="select('pass')"><Satellite /> Satellite trainer</button>
          </template>
          <button v-if="canCheck" :aria-pressed="tab==='check'" @click="select('check')">Northlight check</button>
          <button :aria-pressed="tab==='notes'" @click="select('notes')"><NotebookPen /> Investigation journal</button>
        </div>
        <div class="rule"></div>
        <template v-if="tab==='site'">
          <template v-if="away">
            <p class="mono">Rain ticks against the high windows. A blue case sits at the end of the records desk.</p>
            <h2 tabindex="-1" class="speaker">Imani Bell <span>Archive custodian</span></h2>
            <SignalStrip :incoming="firstVisit" kind="room" speaker="Imani Bell" :phrases="[{text:'Three boxes survived. This ledger came up from Quarry. The duty register is on a data cartridge. All I get out of the reader is a buzz.',clip:'boxes'}]" />
            <div class="actions">
              <button @click="act('ledger')">Inspect repair ledger</button>
              <button v-if="!echo.kit" class="primary" @click="act('kit')">Recover receiver kit</button>
            </div>
            <p v-if="echo.kit">Use the packet bench to read the duty register. The satellite trainer holds an old practice pass. You can take both back to Northlight.</p>
          </template>
          <template v-else>
            <h2 tabindex="-1" class="speaker">Ev Calder <span>Northlight</span></h2>
            <p v-if="echo.completedAt">“We were still answering Quarry three days in. I couldn't see that whole week until you put the records side by side. Can you check the noise on the dock?”</p>
            <SignalStrip v-else :incoming="briefing" kind="room" speaker="Ev Calder" :phrases="[{text:'Rowan says Imani Bell kept the dispatch boxes at Bellweather. I have my log from the storm. Maybe we can work out who was still on the air.',clip:'archiveLead'}]" />
            <div class="actions">
              <button @click="act('log')">Read Ev’s storm log</button>
              <button class="primary" @click="act('visit')"><Truck /> Ride to Bellweather · 45 min</button>
            </div>
          </template>
          <p id="field-result" tabindex="-1" role="status" class="feedback">{{ notice }}</p>
        </template>
        <template v-else-if="tab==='check'">
          <h2>Northlight · Dock receiver</h2>
          <p>The test frame breaks up at the bench. The decoder is already set to 1200 baud. Measure the starting noise, investigate the equipment here and document a working setup.</p>
          <p class="mono">Original noise {{ home.baseline ?? '…' }} dBm · Current reading {{ home.reading ?? '…' }} dBm</p>
          <div class="actions">
            <button :aria-pressed="home.lamp" @click="act({home:'lamp'})">Work light {{ home.lamp ? 'on' : 'off' }}</button>
            <button :aria-pressed="home.battery" @click="act({home:'battery'})">Battery power</button>
            <button :aria-pressed="home.remote" @click="act({home:'remote'})">Move pickup away</button>
            <button @click="act({home:'measure'})">Measure dock noise</button>
            <button class="primary" @click="act({home:'decode'})">Check test frame</button>
          </div>
          <p role="status" class="feedback">{{ notice }}</p>
        </template>
        <InvestigationJournal v-else-if="tab==='notes'" :echo="echo" :notice="notice" editable @act="act" />
        <EchoBench v-else :echo="echo" :satellite="tab==='pass'" :notice="notice" @act="act" />
        <div class="row">
          <p v-if="!echo.completedAt && readyToReturn(echo)" class="live">{{ away ? 'Ready to return' : 'Ready to file' }} · Chronology supported.</p>
          <button v-if="away" @click="act('return')"><Truck /> Return to Northlight · 45 min</button>
          <button v-else @click="act('close')">Back to station</button>
        </div>
      </section>
    </article>
    <aside>
      <section class="mission">
        <h2>Field notebook</h2>
        <p>Did everyone lose contact at once? Collect records and compare their origins in the investigation journal.</p>
        <ol>
          <li v-for="goal in goals" :key="goal.title" :class="{past:goal.done}">
            <i><Check v-if="goal.done" /></i><span><span v-if="goal.done" class="sr">Done · </span>{{ goal.title }}</span>
          </li>
        </ol>
        <p v-if="canCheck" class="live">{{ home.record.success ? 'Dock check logged.' : 'Optional work · Northlight check' }}</p>
        <p class="mono">You can leave and return. The kit and all filed records travel with you. Hints count as guidance on the indicated task.</p>
      </section>
    </aside>
  </main>
</template>

<style scoped>
.field { align-items:start }
.instrument { grid-template-columns:minmax(0,1fr) }
h1 { margin:0; scroll-margin-top:24px }
.exploring h1 { font-size:clamp(24px,2.8vw,42px) }
.exploring .instrument { background:linear-gradient(#152630,#111c24); border-top:2px solid #ca924f }
.world strong { font-size:15px }
.actions { gap:8px }
button { padding-inline:12px }
.rule { border-top:1px solid var(--line) }
ol { grid-template-rows:auto; margin:16px 0 }
li i { flex:none }
.mission p { margin-top:10px }
.sr { position:absolute; clip-path:inset(50%); width:1px; height:1px; overflow:hidden }
@media(max-width:950px) { aside { grid-template-columns:1fr } }
@media(max-width:640px) { .actions button { flex:auto } }
</style>
