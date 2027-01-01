<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import ServiceBench from './ServiceBench.vue'
import { dayPart } from './home.ts'
import { localTime } from './schedule.ts'
import { benShift, note, service, type Job } from './service.ts'
import TestBox from './TestBox.vue'
import { conversations, handoff, status } from './quarry.ts'
import type { Region } from './region.ts'
import { openJob } from './toolkit/book.ts'
import WorldScene from './scene/WorldScene.vue'
import type { Target } from './scene/places.ts'
import DialogueReplies from './DialogueReplies.vue'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{change:[region:Region],map:[],travel:[to:'Northlight']}>()
const q = computed(()=>props.region.quarry!)
const due = computed(()=>benShift(props.region))
const job = ref<Job>()
const lamps = computed(()=>['Evening','Night'].includes(dayPart(props.region.minute)))
function waitForBen() {
  emit('change',service(props.region,'ben','wait').region)
  focus()
}
function collect() {
  emit('change',handoff(props.region,'collect'))
  focus()
}
function begin(id:Job) {
  if (!q.value[id]) emit('change',service(props.region,id,'accept').region)
  job.value = id
  focus()
}
const here = ref<Target>()
const response = ref('')
const panel = ref<HTMLElement>()
function show(id:Target) {
  if (id==='exit') return emit('travel','Northlight')
  if (id==='map') return emit('map')
  job.value = undefined
  here.value = id
  response.value = ''
  focus()
}
function focus() {
  nextTick(()=>{
    panel.value?.focus({preventScroll:true})
    panel.value?.scrollIntoView({block:'nearest'})
  })
}
function reply(_:string,line:string) {
  response.value = line
  focus()
}
</script>

<template>
  <main class="wrap exploring quarry">
    <WorldScene place="Quarry" :minute="region.minute" highlight="orders" @use="show">
      <template #name><h2 tabindex="-1">Quarry Exchange</h2></template>
      <template #layers>
        <TestBox v-if="q.stores?.filed && !q.collected" style="right:2%;top:30%;width:9%" />
        <div v-if="q.ben?.filed" class="method" aria-hidden="true">B2<br>✓</div>
      </template>
    </WorldScene>
    <section ref="panel" tabindex="-1" aria-label="Cooperative workshop" class="counter">
      <span class="eyebrow">If you tested it, write down how.</span>
      <ServiceBench v-if="job" :key="job" :region="region" :id="job" @change="emit('change',$event)" />
      <template v-else-if="!here">
        <h2>The Things Worth Keeping</h2>
        <p v-if="lamps">The bench lamps are on. Under the clock, Ben holds a tag close to the light to read the faded ink.</p>
        <p v-else-if="region.minute===region.quarry!.first">Sunlight catches the worn edge of the bench. A fan turns beside a clock with a new minute hand.</p>
        <p v-else>Ben has moved his notebook into the patch of sunlight. The minute hand is still going.</p>
        <p><strong>Tomas Reed</strong> · “{{ region.minute===region.quarry!.first ? 'Northlight, is it? Let’s see how you like our bench.' : 'Left you a space by the meter.' }}”</p>
      </template>
      <template v-else-if="here==='tomas' || here==='ben'">
        <p><strong>{{ here==='tomas' ? 'Tomas Reed' : 'Ben Calderon' }}</strong> · “{{ response || (here==='tomas' ? 'We keep the red tags away from the return shelf. Saves somebody a long walk back.' : 'When he says ‘the usual test’, I wish he’d remember I wasn’t here for the last ten years of usual tests.') }}”</p>
        <p v-if="here==='ben' && q.ben?.filed">Ben taps the method card. “It starts with what still works. I can show the next shift that much.”</p>
        <p v-if="here==='ben' && region.echo?.book.shelf">You tell Ben about the bench card at Northlight. <strong>Ben</strong> · “Could you show me how you keep track of the readings?”</p>
        <DialogueReplies :replies="conversations[here]" @choose="reply" />
      </template>
      <template v-else-if="here==='stock'">
        <h2>Out of service · red tray</h2>
        <p>Ben · “This one says tested. It doesn’t tell me anything else.”</p>
        <p>Tomas · “See if it’s got a date.” Ben shakes his head. “Then somebody tested their pencil.”</p>
        <div class="tags">
          <p><strong>Red tag · B17</strong><br>TESTED<br>No date, value or rating. Leave in the tray.</p>
          <p><strong>Stock card · B18</strong><br>Last shift · 200 Ω, 1 W marking. Isolated reading 200 Ω. Never checked under load.</p>
        </div>
        <p>Ben · “That tells me which drawer. Still have to check the drawing.”</p>
      </template>
      <template v-else-if="here==='returns'">
        <h2>Return shelf</h2>
        <p role="status">{{ status(region) }}</p>
        <button v-if="q.stores?.filed && !q.collected" class="primary" @click="collect">Collect the test box for Rowan</button>
        <button v-if="q.collected && !q.received" @click="emit('map')">Find Millcross on the map</button>
      </template>
      <template v-else-if="here==='orders' || here==='test'">
        <h2>Millcross stores · M1</h2>
        <p v-if="!q.stores">Ben · “Rowan’s test box stopped drawing current. That’s not much to go on.”</p>
        <p v-if="!q.stores">Tomas · “It’s enough to start. It’s not enough to order a part.”</p>
        <p v-else>{{ q.stores.filed ? 'Verified' : q.stores.deferred ? 'Set aside' : 'In progress' }} · {{ note('stores',q.stores) }}</p>
        <button @click="begin('stores')">{{ !q.stores ? 'Take Rowan’s order' : q.stores.filed ? 'Read the signed card' : 'Open the test box' }}</button>
      </template>
      <p v-else>Tomas · “Take the practice bank if you want to get a feel for the meter first.”</p>
      <div v-if="due && (here==='orders' || here==='ben' || job==='stores') && job!=='ben'" class="follow">
        <h3>Ben’s bench · B2</h3>
        <template v-if="region.minute<due">
          <p>Ben · “Can I do the next one?” Tomas · “You can if you tell me why you’re doing it.”</p>
          <button @click="waitForBen">Stay for the next box · {{ localTime(due) }}</button>
        </template>
        <template v-else>
          <p v-if="!q.ben">Tomas reaches toward the meter, then stops. “No. Tell me what you’re looking for.” Ben pulls up another stool for you.</p>
          <p v-else>{{ note('ben',q.ben) }}</p>
          <button @click="begin('ben')">{{ q.ben?.filed ? 'Read Ben’s method' : 'Work alongside Ben' }}</button>
        </template>
      </div>
      <p v-if="(q.stores && !q.stores.filed) || (q.ben && !q.ben.filed)">Leaving Quarry disconnects the supply and puts unfinished work on the red tray.</p>
      <div class="actions">
        <button v-if="q.stores?.filed && here!=='returns'" @click="show('returns')">Check return shelf</button>
        <button v-if="job || here!=='orders'" @click="show('orders')">Read the board</button>
        <button @click="emit('change',openJob(props.region,'bank',Date.now()))">Free lab · load bank</button>
        <button @click="emit('map')">Plan the road home</button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.method { position:absolute; left:56%; top:31%; background:#f6dc90; color:#593820; transform:rotate(7deg); padding:1%; font:bold clamp(9px,1.4vw,20px)/1 var(--mono); box-shadow:2px 3px 5px #25160d }
.follow { border-top:1px solid #876849; display:grid; gap:10px; padding-top:14px }
.counter { display:grid; gap:14px; background:linear-gradient(115deg,#342a20,#172126); padding:clamp(16px,3vw,32px) }
.counter strong { color:var(--gold) }
.tags { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr)); gap:14px }
.tags p { background:#e5d5b1; color:#2e251d; border-left:7px solid #578176; padding:14px }
.tags p:first-child { border-color:#a14533 }
.tags strong { color:inherit }
.counter button { min-height:44px }
</style>
