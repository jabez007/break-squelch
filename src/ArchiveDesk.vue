<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import type { Region } from './region.ts'
import type { Entry } from './story.ts'
import type { Inquiry } from './remember.ts'
import { leads, notes, reference, seedComparison, selectedLead } from './remember.ts'
import { millMemory } from './encounters.ts'
import { exchangeTime } from './echoRecord.ts'
import { localTime } from './schedule.ts'
import SignalStrip from './scene/SignalStrip.vue'
import DialogueReplies from './DialogueReplies.vue'

const props = defineProps<{region:Region,account?:Entry,first:boolean}>()
const emit = defineEmits<{act:[step:Inquiry|'ledger'|'kit'],bench:[],clear:[]}>()
const echo = computed(()=>props.region.echo!)
const book = computed(()=>echo.value.book)
const ledger = computed(()=>echo.value.records.find(r=>r.id==='clue.e06'))
const answer = computed(()=>selectedLead(props.region))
const here = ref<'imani'|'index'|'shelf'>('imani')
const panel = ref<HTMLElement>()
const comment = ref('')
const asking = ref(false)
const opening = ref(props.first)
const greeting = {text:'If you’re looking for a record, tell me what you’re hoping to establish. That helps me find the right one.',clip:'imani-index'}
const cartridge = {text:'Three boxes survived. This ledger came up from Quarry. The duty register is on a data cartridge. All I get out of the reader is a buzz.',clip:'boxes'}
const boxes = ref(false)
const dispatchAnswer = ref<HTMLElement>()
function askBoxes() {
  boxes.value = true
  nextTick(()=>dispatchAnswer.value?.focus())
}
function readIndex() {
  emit('act','ledger')
  emit('clear')
  focus()
}

function show(place:typeof here.value) {
  emit('clear')
  here.value = place
  boxes.value = false
  asking.value = place==='imani'
  opening.value = false
  comment.value = ''
  focus()
}
function focus() {
  nextTick(()=>panel.value?.focus())
}
function ask(lead:NonNullable<typeof answer.value>['id']) {
  emit('act',{lead})
  asking.value = false
  opening.value = false
  focus()
}
function file(note:'request'|'reference') {
  comment.value = ''
  emit('act',{note})
  focus()
}
defineExpose({show})
</script>

<template>
  <section ref="panel" tabindex="-1" class="counter" aria-label="Bellweather reception">
    <template v-if="here==='imani'">
      <span class="eyebrow">The Office That Stayed Open</span>
      <p>{{ answer ? 'Imani puts a strip of paper in her place and slides the other chair out with her foot.' : 'Rain taps on the high windows. Someone has stitched two half-empty binders together. Imani finishes a label.' }}</p>
      <SignalStrip v-if="asking || !answer" :incoming="opening || asking" kind="room" speaker="Imani Bell"
        :phrases="opening ? [greeting,cartridge] : [greeting]" />
      <p v-else role="status"><strong>Imani Bell</strong> · “{{ answer.line }}”</p>
      <DialogueReplies v-if="asking || !answer" :replies="leads(region)" @choose="ask" />
      <button v-else @click="show('imani')">Ask about another lead</button>
      <template v-if="!opening && !echo.skills.packet.success">
        <button v-if="!boxes" @click="askBoxes">Ask about the dispatch boxes</button>
        <div v-else ref="dispatchAnswer" tabindex="-1">
          <SignalStrip incoming kind="room" speaker="Imani Bell" :phrases="[cartridge]" />
        </div>
      </template>
      <p v-if="!echo.skills.interference.success">Imani · “I need the duty register off that cartridge. Could you track down the buzz in the reader?”</p>
      <p v-else>You have two readings for Imani. The comparison is in the journal.</p>
    </template>
    <template v-else-if="here==='index'">
      <h2>A Receipt With No Delivery</h2>
      <p>Imani puts your notes beside the Quarry file.</p>
      <div class="cards">
        <section><h3>Millcross · This season</h3>
          <small>Agreement acknowledged · {{ localTime(exchangeTime(region)!) }}</small>
          <p>{{ seedComparison(region) }}</p>
        </section>
        <section><h3>Quarry · Repair ledger</h3>
          <template v-if="ledger">
            <small>{{ ledger.source }} · {{ ledger.origin }}</small>
            <p>{{ ledger.text }}</p>
          </template>
          <button v-else @click="readIndex">Read Quarry’s ledger</button>
        </section>
      </div>
      <p v-if="region.neighbors?.memory">Rowan Hale · Millcross recollection · date uncertain<br>“{{ millMemory }}”</p>
      <p v-if="account">{{ account.source }} · Firsthand reception<br>“{{ account.text }}”</p>
      <template v-if="ledger">
        <p>Imani · “What would you put in the space beside ‘outcome’?”</p>
        <div v-if="!book.request" class="actions">
          <button @click="comment='The page isn’t a truck. Find a receiving tally before you put that down.'">Mark the spares delivered</button>
          <button @click="comment='We don’t even know who saw the request. A blank space can’t tell us why.'">Mark the request refused</button>
          <button @click="file('request')">File request · leave delivery open</button>
        </div>
        <p v-else class="live">{{ notes.request }} Imani · “Leave the uncertainty in the note.”</p>
        <button v-if="region.neighbors?.memory" @click="comment='Rowan remembers waiting at Millcross. This is Quarry’s request. Neither gives us a matching number or a shared date.'">Tell Imani what Rowan remembers</button>
        <button @click="comment='A request can go out and get an answer. It still needs someone at the other end to count what came off the cart.'">Ask Imani what would count</button>
        <p role="status">{{ comment && 'Imani Bell · “'+comment+'”' }}</p>
      </template>
    </template>
    <template v-else>
      <h2>Something Worth Keeping</h2>
      <p>Imani · “Only the green labels, please. The private files stay here. Take a bench card for Ev if it’ll help.”</p>
      <blockquote>{{ reference }}</blockquote>
      <p v-if="book.reference" class="live">{{ book.shelf ? 'A copy is on the Northlight bench.' : 'One copy tucked into your notebook.' }} The original stays on the shelf.</p>
      <button v-else @click="file('reference')">Match the green label and take a public copy</button>
    </template>
    <div class="actions">
      <button v-if="here!=='index'" @click="show('index')">Compare the seed agreement</button>
      <button v-if="here!=='shelf'" @click="show('shelf')">Browse public manuals</button>
      <button v-if="here!=='imani'" @click="show('imani')">Return to Imani</button>
      <button v-if="here!=='index'" @click="emit('act','ledger')">Inspect repair ledger</button>
      <button v-if="!echo.kit" class="primary" @click="emit('act','kit')">Recover receiver kit</button>
      <button v-else class="primary" @click="emit('bench')">Examine the receiver</button>
    </div>
  </section>
</template>

<style scoped>
.counter { display:grid; gap:14px; min-width:0 }
.cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr)); gap:14px }
.cards section { background:repeating-linear-gradient(#eae0c8 0 27px,#d1ccb6 27px 28px); color:#252c29; padding:18px; border-top:5px solid #56766a; box-shadow:0 4px 9px #0005 }
.cards section+section { border-color:#af6835 }
.cards p { margin-top:9px; line-height:28px }
.cards h3 { color:inherit }
</style>
