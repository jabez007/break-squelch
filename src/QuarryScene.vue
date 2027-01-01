<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { conversations } from './quarry.ts'
import type { Region } from './region.ts'
import { openJob } from './toolkit/book.ts'
import WorldScene from './scene/WorldScene.vue'
import type { Target } from './scene/places.ts'
import DialogueReplies from './DialogueReplies.vue'

const props = defineProps<{region:Region}>()
const emit = defineEmits<{change:[region:Region],map:[],travel:[to:'Northlight']}>()
const here = ref<Target>()
const response = ref('')
const panel = ref<HTMLElement>()
function show(id:Target) {
  if (id==='exit') return emit('travel','Northlight')
  if (id==='map') return emit('map')
  here.value = id
  response.value = ''
  focus()
}
function focus() {
  nextTick(()=>panel.value?.focus())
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
    </WorldScene>
    <section ref="panel" tabindex="-1" aria-label="Cooperative workshop" class="counter">
      <span class="eyebrow">If you tested it, write down how.</span>
      <template v-if="!here">
        <h2>The Things Worth Keeping</h2>
        <p v-if="region.minute===region.quarry!.first">Sunlight catches the worn edge of the bench. A fan turns beside a clock with a new minute hand.</p>
        <p v-else>Ben has moved his notebook into the patch of sunlight. The minute hand is still going.</p>
        <p><strong>Tomas Reed</strong> · “{{ region.minute===region.quarry!.first ? 'Northlight, is it? Let’s see how you like our bench.' : 'Left you a space by the meter.' }}”</p>
      </template>
      <template v-else-if="here==='tomas' || here==='ben'">
        <p><strong>{{ here==='tomas' ? 'Tomas Reed' : 'Ben Calderon' }}</strong> · “{{ response || (here==='tomas' ? 'We keep the red tags away from the return shelf. Saves somebody a long walk back.' : 'When he says ‘the usual test’, I wish he’d remember I wasn’t here for the last ten years of usual tests.') }}”</p>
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
      <p v-else-if="here==='returns'">Ben · “Nothing for collection on our shelf. Red tags stay over by the drawers.”</p>
      <p v-else-if="here==='orders'">Millcross stores · Check the six volt test box. No rush. Rowan can still do the count by hand.</p>
      <p v-else>Tomas · “Take the practice bank if you want to get a feel for the meter first.”</p>
      <div class="actions">
        <button v-if="here!=='orders'" @click="show('orders')">Read the board</button>
        <button @click="emit('change',openJob(props.region,'bank',Date.now()))">Free lab · load bank</button>
        <button @click="emit('map')">Plan the road home</button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.counter { display:grid; gap:14px; background:linear-gradient(115deg,#342a20,#172126); padding:clamp(16px,3vw,32px) }
.counter strong { color:var(--gold) }
.tags { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr)); gap:14px }
.tags p { background:#e5d5b1; color:#2e251d; border-left:7px solid #578176; padding:14px }
.tags p:first-child { border-color:#a14533 }
.tags strong { color:inherit }
.counter button { min-height:44px }
</style>
