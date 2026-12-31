<script setup lang="ts">
import { computed, inject, onUnmounted, ref, watch } from 'vue'
import { RotateCcw, Square } from '@lucide/vue'
import type { Phrase, Reception } from '../reception.ts'
import { clips, mixerKey } from './audio.ts'

const props = defineProps<{
  speaker:string, intro?:Phrase, phrases:Phrase[], original?:Phrase[], rx?:Reception,
  kind?:'room'|'archive'|'radio', incoming?:boolean
}>()
const audio = inject(mixerKey)!
const position = ref(-1)
type Playback = 'saved'|'incoming'|'replay'|'original'
const mode = ref<Playback>('saved')
const first = computed(() => mode.value === 'original')
const unavailable = ref(false)
const playing = computed(() => position.value !== -1)
const phrases = computed(() => {
  if (first.value && props.original) return props.original
  if (mode.value==='incoming' && props.intro && !props.rx?.recovery) return [props.intro,...props.phrases]
  return props.phrases
})
const receiving = computed(() => playing.value && mode.value==='incoming')
const caption = computed(() => playing.value
  ? phrases.value.slice(0,Math.max(0,position.value+1)) : phrases.value)
const recovery = computed(() => !first.value && props.rx?.recovery)
const level = computed(() => recovery.value && recovery.value.kind === 'repeat' ? recovery.value.level : props.rx?.level)
const label = computed(() => {
  if (props.kind === 'archive') return 'Recording · receive only'
  if (props.kind === 'room') return 'In person'
  if (mode.value==='saved') return 'Saved recording'
  if (mode.value!=='incoming') return 'Local replay'
  if (recovery.value) return recovery.value.kind === 'guide' ? 'Guided copy' : 'Live repeat'
  return 'Reception'
})
let session:AbortController|undefined

// AudioContext suspends in the background. Do not advance captions during that pause.
function wait(seconds:number,signal:AbortSignal) {
  return new Promise<void>(resolve => {
    let last = performance.now()
    const reset = () => { last = performance.now() }
    function tick(now:number) {
      if (!document.hidden) seconds -= (now-last)/1000
      last = now
      if (seconds > 0) frame = requestAnimationFrame(tick)
      else resolve()
    }
    document.addEventListener('visibilitychange',reset,{signal})
    let frame = requestAnimationFrame(tick)
    signal.addEventListener('abort',() => { cancelAnimationFrame(frame); resolve() },{once:true})
  })
}

// The opening and the saved message share one take. Cue times are absolute
// seconds so a local replay can seek both tracks and the captions together.
const messageStart = 4.27
const messageEnds = [4.885,5.38,6.25]
const call = { voice:clips['./voice/gate-faded.mp3'], effect:clips['./voice/winch.mp3'] }
interface Cue { voice:string, effect?:string, offset:number, ends?:number[] }
const cues:Record<string,Cue> = {
  'gate-ask':{...call,offset:0,ends:[messageStart,...messageEnds]},
  'gate-faded':{...call,offset:messageStart,ends:messageEnds},
  'gate-clear':{voice:clips['./voice/gate-clear.mp3'],offset:0,ends:[.615,1.11,1.98]},
}

function cueFor(part:Phrase):Cue|undefined {
  if (!part.clip || part.obscured) return
  return cues[part.clip] ?? {voice:clips['./voice/'+part.clip+'.mp3'],offset:0}
}

async function startPhrase(part:Phrase,local:boolean,signal:AbortSignal) {
  const noise = level.value ? .15/level.value : .022
  audio.playbackNoise.value = local ? 0 : part.obscured ? .24 : noise
  const cue = cueFor(part)
  let duration
  if (cue && !audio.mix.muted) {
    try { duration = await audio.speak(cue.voice,local,signal,cue) }
    catch { if (!signal.aborted) unavailable.value = true }
  }
  return {
    ends:cue?.ends ?? [duration ?? Math.max(1.05,part.text.length/14)],
    offset:cue?.offset ?? 0,
  }
}

async function play(source:Playback='replay') {
  session = audio.beginPlayback()
  const active = session
  const {signal} = active
  signal.addEventListener('abort',() => { position.value = -1 },{once:true})
  position.value = -2
  mode.value = source
  unavailable.value = false
  const local = props.kind === 'room' || props.rx?.recovery?.kind === 'guide' && !first.value
  let index = 0
  while (index < phrases.value.length) {
    if (signal.aborted) return
    const {ends,offset} = await startPhrase(phrases.value[index],local,signal)
    let previous = offset
    for (const end of ends) {
      if (signal.aborted) return
      position.value = index++
      await wait(end-previous,signal)
      previous = end
    }
  }
  active.abort()
}

// Edits to the draft and retuning the live rig must not restart a recorded signal.
watch(() => JSON.stringify([props.speaker,props.phrases,props.rx]),() => {
  session?.abort()
  if (props.incoming) void play('incoming')
  else mode.value = 'saved'
},{immediate:true})
defineExpose({receiving})
onUnmounted(() => session?.abort())
</script>

<template>
  <section class="signal" :aria-label="speaker">
    <div aria-live="polite" class="caption">
      <div class="row mono" aria-atomic="true">
        <strong><i :class="{lit:playing}" /> {{ speaker }}</strong>
        <span><span v-if="level" class="bars" aria-hidden="true"><i v-for="n in 9" :key="n" :class="{on:n<=level}" /></span>{{ label }}<template v-if="level"> · {{ level }}/9</template></span>
      </div>
      <p><template v-for="(part,i) in caption" :key="i"><span
        :class="{gap:part.obscured,active:position===i}">{{ part.text }}</span>{{ i+1 < caption.length ? ' ' : '' }}</template></p>
    </div>
    <div class="actions">
      <button type="button" @click="playing ? session?.abort() : play()">
        <Square v-if="playing" /><RotateCcw v-else />{{ playing ? 'Stop playback' : original ? 'Replay '+(rx?.recovery?.kind==='guide' ? 'guided copy' : 'repeat') : 'Replay recording' }}
      </button>
      <button v-if="original" type="button" @click="play('original')">Replay original</button>
      <small v-if="unavailable">Voice unavailable · captions only</small>
      <small v-else-if="!phrases.some(p => p.clip)">Text record</small>
    </div>
  </section>
</template>

<style scoped>
.signal { background:linear-gradient(120deg,#102827,#07161b); color:#c2f1d4; border:1px solid #456961; border-radius:6px; padding:14px; box-shadow:inset 0 2px 9px #0006; display:grid; gap:10px; min-width:0 }
.caption { display:grid; gap:10px }
strong { color:var(--green) }
i { display:inline-block; height:8px; width:8px; background:#536864; border-radius:50% }
.bars { display:inline-flex; gap:3px; margin-right:10px }
.bars i { border-radius:0; width:5px; height:11px; background:#34524b }
.bars i.on { background:#80edaf }
.lit { background:#96ffba; box-shadow:0 0 8px #8bffc9 }
p { min-height:1.65em; font:500 clamp(16px,1.6vw,20px)/1.65 var(--mono); overflow-wrap:anywhere; white-space:pre-wrap }
.active { color:#07161b; background:#b2f6d2; box-shadow:0 0 0 2px #b2f6d2 }
.gap { color:var(--gold); border-bottom:1px dashed }
.gap.active { background:var(--gold); color:#07161b; box-shadow:none }
button { font-size:15px; min-height:44px; padding:6px 12px }
</style>
