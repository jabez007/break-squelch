<script setup lang="ts">
import { computed, ref } from 'vue'
import { project, type Reception, type SignalId } from './reception.ts'
import SignalStrip from './scene/SignalStrip.vue'

const props = defineProps<{
  script:SignalId, speaker:string, draft:string, rx?:Reception, priority?:boolean,
  intro?:{text:string,clip:string}
}>()
const emit = defineEmits<{write:[text:string],clarify:[],reveal:[],record:[]}>()
const parts = computed(() => project(props.script,props.rx))
const gap = computed(() => parts.value.some(p => p.obscured))
const original = computed(() => {
  const words = project(props.script,props.rx,true)
  return props.intro ? [props.intro,...words] : words
})
const first = computed(() => props.rx?.recovery ? original.value : undefined)
const phrases = computed(() => first.value ? parts.value : original.value)
const choices = ref<HTMLElement>()
const receiver = ref<HTMLElement>()
defineExpose({focus:() => {
  choices.value?.focus({preventScroll:true})
  receiver.value?.scrollIntoView({block:'start'})
}})

// The slip and the free-text editor share a single saved draft. Parse only whole selections.
const selections = computed(() => {
  let rest = props.draft.trim().toUpperCase()
  return parts.value.map(part => {
    const word = [...part.choices ?? [],'?'].find(c => rest === c || rest.startsWith(c+' '))
    if (word) rest = rest.slice(word.length).trim()
    return word
  })
})
function choose(index:number,text:string) {
  emit('write',selections.value.map((s,i) => i===index ? text : s ?? '?').join(' '))
}
</script>

<template>
  <div ref="receiver" class="copy">
    <SignalStrip :speaker="speaker" :phrases="phrases" :rx="rx" :original="first" autoplay />
    <p v-if="gap" class="feedback">{{ script==='gate' ? 'A dock winch cut across the gate letter.' : 'The signal faded.' }} Mark what you missed. Replay keeps the gap. Ask the sender for a repeat.</p>
    <div class="row"><strong>Build your readback</strong><span class="mono">{{ selections.filter(s => s && s!=='?').length }} / {{ parts.length }} marked</span></div>
    <div ref="choices" tabindex="-1" class="slip" role="group" aria-label="Build your readback">
      <div v-for="(part,i) in parts" :key="i" role="group" :aria-label="'Phrase '+(i+1)">
        <b class="mono">0{{ i+1 }}</b>
        <button v-for="option in part.choices" :key="option" type="button" :aria-pressed="selections[i]===option" @click="choose(i,option)">{{ option }}</button>
        <button type="button" :aria-label="'Mark phrase '+(i+1)+' uncertain'" :aria-pressed="selections[i]==='?'" @click="choose(i,'?')">? Unsure</button>
      </div>
    </div>
    <div v-if="rx && !rx.recovery" class="actions">
      <button type="button" @click="emit('clarify')">Request repeat</button>
      <button v-if="gap" type="button" class="quiet" @click="emit('reveal')">Reveal missing words · guided</button>
    </div>
    <form @submit.prevent="emit('record')">
      <label>{{ priority ? 'Priority copy' : 'Copy message' }}
        <input type="text" autocomplete="off" :spellcheck="false" :maxlength="priority ? 80 : 90" :value="draft"
          placeholder="Pick phrases or type here" @input="emit('write',($event.target as HTMLInputElement).value)">
      </label>
      <button class="primary">{{ priority ? 'Record priority' : 'Record copy · read back' }}</button>
    </form>
  </div>
</template>

<style scoped>
.copy,.slip,form,label { display:grid; gap:10px; min-width:0 }
.slip { grid-template-columns:repeat(auto-fit,minmax(min(160px,100%),1fr)) }
.slip div { display:flex; flex-direction:column; gap:5px }
b,strong { color:var(--gold) }
.copy { scroll-margin-top:104px }
form { border-top:1px solid #756647; padding-top:10px }
.slip button:only-of-type { border:1px dashed #c89961; color:#ffd08c; background:repeating-linear-gradient(125deg,#283134 0 7px,#1d292e 7px 14px) }
button { min-height:44px }
.slip button { font:500 14px var(--mono); padding:7px 6px; flex:1 }
.slip button[aria-pressed=true] { border-color:var(--gold); color:#141c21; background:var(--gold) }
input { width:100%; min-width:0; background:#0b181e; color:white; padding:12px; border:1px solid #64828f; border-radius:4px; font:500 16px var(--mono) }
@media(max-width:620px){
  .slip { grid-template-columns:1fr }
  .slip div { flex-direction:row; align-items:center }
  .slip button { font-size:13px; align-self:stretch; overflow-wrap:anywhere }
}
</style>
