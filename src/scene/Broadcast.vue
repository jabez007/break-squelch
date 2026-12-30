<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { recordings, type Cue } from './cues.ts'
import type { Mixer } from './audio.ts'

const clips = import.meta.glob<string>('./voice/*.mp3',{ eager:true, import:'default' })
const props = defineProps<{ cue:Cue, audio:Mixer }>()
const emit = defineEmits<{ done:[] }>()
const dialog = ref<HTMLDialogElement>()
const speaker = ref('')
const caption = ref('')
const missing = ref(false)
const stop = new AbortController()
const level = ref(0)
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
let frame:number
// Captions still run when muted or offline with a damaged clip. Hidden tabs pause both clocks.
function wait(seconds:number) {
  return new Promise<void>(resolve => {
    let last = performance.now()
    function tick(now:number) {
      if (stop.signal.aborted) return
      if (!document.hidden) seconds -= (now-last)/1000
      if (!reduced.matches) level.value = Math.round(props.audio.level()*11)
      last = now
      if (seconds <= 0) resolve()
      else frame = requestAnimationFrame(tick)
    }
    const reset = () => { last = performance.now() }
    document.addEventListener('visibilitychange',reset,{signal:stop.signal})
    frame = requestAnimationFrame(tick)
  })
}
async function play() {
  dialog.value?.showModal()
  for (const [key,text,duration] of recordings[props.cue]) {
    const local = key.startsWith('ev')
    const nextSpeaker = local ? 'Ev Calder · Northlight' : 'Rowan Hale · Millcross'
    // A caption boundary can fall in the middle of one continuous transmission.
    if (speaker.value !== nextSpeaker) {
      speaker.value = nextSpeaker
      props.audio.playbackNoise.value = local ? 0 : .13
      caption.value = local ? '…' : '[Static]'
      await wait(.35)
    }
    let length
    try {
      length = await props.audio.speak(clips['./voice/'+key+'.mp3'],local,stop.signal)
    } catch { missing.value = true }
    if (stop.signal.aborted) return
    props.audio.playbackNoise.value = local ? 0 : .022
    caption.value = text
    await wait(length ?? duration)
  }
  await wait(.65)
  finish()
}
function finish() {
  dialog.value?.close()
  emit('done')
}
onMounted(play)
onUnmounted(() => {
  stop.abort()
  cancelAnimationFrame(frame)
  props.audio.playbackNoise.value = undefined
})
</script>

<template>
  <dialog ref="dialog" aria-label="First Contact playback" @cancel.prevent="finish">
    <div aria-live="polite" aria-atomic="true">
      <div class="row">
        <span class="mono live">{{ speaker }}</span>
        <span class="meter" aria-hidden="true"><i v-for="i in 11" :key="i" :class="{lit:i<=level}" /></span>
      </div>
      <p>{{ caption }}</p>
    </div>
    <small v-if="missing">Voice unavailable · captions only</small>
    <div class="actions">
      <button autofocus @click="finish">Skip playback</button>
      <button @click="audio.choose(!audio.mix.muted)">{{ audio.mix.muted ? 'Enable sound' : 'Mute' }}</button>
    </div>
  </dialog>
</template>

<style scoped>
dialog { width:min(92%,700px); border-top:3px solid var(--green); background:linear-gradient(125deg,#123237,#0b171e); padding:clamp(20px,4vw,44px) }
dialog::backdrop { background:#04121bb0; backdrop-filter:blur(2px) }
p { font-size:clamp(21px,2.4vw,32px); min-height:4.6em; margin:26px 0; line-height:1.4 }
.meter { display:flex; gap:3px; align-items:center }
i { width:3px; height:24px; background:#486366 }
i.lit { background:var(--green) }
</style>
