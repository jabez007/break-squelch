import { onUnmounted, reactive, ref, watch, type InjectionKey, type Ref } from 'vue'
import type { Place } from './places.ts'

const key = 'break-squelch.sound'
export const channels = ['Voice','Radio','Ambience','Interface'] as const
type Channel = typeof channels[number]
const defaults = { muted:true, Voice:85, Radio:48, Ambience:36, Interface:40 }
function preferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (typeof saved?.muted !== 'boolean') return
    const mix = {...defaults, muted:saved.muted}
    for (const c of channels) {
      if (Number.isInteger(saved[c]) && saved[c] >= 0 && saved[c] <= 100) mix[c] = saved[c]
    }
    return mix
  } catch { /* Storage can be blocked. Keep the session playable. */ }
}

interface PlaybackOptions { effect?:string, offset?:number }

function mixer() {
  const ctx = new AudioContext()
  const bus = (name:Channel) => {
    const gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(ctx.destination)
    return [name,gain] as const
  }
  const buses = Object.fromEntries(channels.map(bus)) as Record<Channel,GainNode>
  const noise = ctx.createBuffer(1,ctx.sampleRate * 4,ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1
  const loop = ctx.createBufferSource()
  loop.buffer = noise
  loop.loop = true
  loop.start()
  function filter(to:Channel,type:BiquadFilterType,frequency:number) {
    const band = ctx.createBiquadFilter()
    band.type = type
    band.frequency.value = frequency
    band.connect(buses[to])
    return band
  }
  const air = filter('Ambience','lowpass',280)
  const wind = ctx.createOscillator()
  wind.frequency.value = .16
  const gust = ctx.createGain()
  gust.gain.value = 120
  wind.connect(gust).connect(air.frequency)
  wind.start()
  const room = ctx.createGain()
  loop.connect(room).connect(air)
  const hiss = ctx.createGain()
  hiss.gain.value = 0
  loop.connect(hiss).connect(filter('Radio','bandpass',1900))
  const meter = ctx.createAnalyser()
  meter.fftSize = 512
  buses.Voice.connect(meter)
  const waveform = new Float32Array(meter.fftSize)
  function level() {
    meter.getFloatTimeDomainData(waveform)
    return Math.min(1, Math.max(...waveform)*4)
  }
  const speaker = filter('Voice','lowpass',3400)
  function apply(mix:typeof defaults,place:Place,level:number,daylight:boolean) {
    const t = ctx.currentTime
    for (const c of channels) buses[c].gain.setTargetAtTime(mix.muted ? 0 : mix[c]/100,t,.012)
    const hz = {Northlight:daylight ? 490 : 280, Depot:630, Ridge:980, Bellweather:2400, Millcross:385, Riverbend:1450, Quarry:210}[place]
    air.frequency.setTargetAtTime(hz,t,.3)
    room.gain.setTargetAtTime(place === 'Ridge' ? .28 : place === 'Riverbend' ? .19 : .12,t,.2)
    hiss.gain.setTargetAtTime(level,t,.03)
  }
  function click(radio:boolean) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    const envelope = ctx.createGain()
    envelope.gain.value = radio ? .14 : .06
    envelope.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+(radio ? .32 : .05))
    source.connect(envelope).connect(buses[radio ? 'Radio' : 'Interface'])
    source.start(0,0,radio ? .32 : .05)
  }
  async function decode(url:string,signal:AbortSignal) {
    const response = await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(4000)])})
    if (!response.ok) throw Error('Voice unavailable')
    return ctx.decodeAudioData(await response.arrayBuffer())
  }
  function start(data:AudioBuffer,target:AudioNode,signal:AbortSignal,at:number,offset:number) {
    const source = ctx.createBufferSource()
    source.buffer = data
    source.connect(target)
    source.start(at,offset)
    signal.addEventListener('abort',() => source.stop(),{once:true})
  }
  async function speak(url:string,local:boolean,signal:AbortSignal,{effect,offset=0}:PlaybackOptions={}) {
    // The voice already omits lost words, even if the radio track is muted or unavailable.
    const [voice,radio] = await Promise.all([
      decode(url,signal), effect ? decode(effect,signal).catch(() => undefined) : undefined,
    ])
    if (signal.aborted || ctx.state !== 'running') return
    const at = ctx.currentTime
    start(voice,local ? buses.Voice : speaker,signal,at,offset)
    if (radio) start(radio,buses.Radio,signal,at,offset)
    return {duration:voice.duration,position:() => offset + (ctx.currentTime-at)}
  }
  return {ctx, apply, click, speak, level}
}

export const mixerKey:InjectionKey<Mixer> = Symbol('station audio')
export const clips = import.meta.glob<string>('./voice/*.mp3',{ eager:true, import:'default' })

export function useAudio(place:Ref<Place>,daylight:Ref<boolean>) {
  const saved = preferences()
  const mix = reactive(saved ?? {...defaults})
  const choosing = ref(!saved)
  const unavailable = ref(false)
  const receiverNoise = ref(0)
  // Zero silences the receiver for local speech. Undefined hands it back to the dial.
  const playbackNoise = ref<number>()
  let playing:AbortController|undefined
  function beginPlayback() {
    playing?.abort()
    const session = playing = new AbortController()
    session.signal.addEventListener('abort',() => {
      playbackNoise.value = undefined
      playing = undefined
    },{once:true})
    return session
  }
  let output:ReturnType<typeof mixer> | undefined
  function sync() { output?.apply(mix,place.value,playbackNoise.value ?? receiverNoise.value,daylight.value) }
  function activate() {
    if (unavailable.value || (!output && mix.muted)) return
    try {
      output ??= mixer()
      sync()
      if (output.ctx.state !== 'running') {
        output.ctx.resume().catch(() => { unavailable.value = true })
      }
    } catch { unavailable.value = true }
  }
  function choose(muted:boolean) {
    mix.muted = muted
    choosing.value = false
    activate()
  }
  function gesture(event:MouseEvent) {
    activate()
    const button = (event.target as Element).closest('button')
    if (button) output?.click(!!button.closest('.instrument'))
  }
  function visibility() {
    if (document.hidden) void output?.ctx.suspend()
    else activate()
  }
  document.addEventListener('click',gesture,true)
  document.addEventListener('visibilitychange',visibility)
  watch([place,daylight,receiverNoise,playbackNoise],sync)
  watch([mix,choosing],() => {
    sync()
    try { localStorage.setItem(key,JSON.stringify(mix)) } catch { /* Session only. */ }
  })
  onUnmounted(() => {
    document.removeEventListener('click',gesture,true)
    document.removeEventListener('visibilitychange',visibility)
    playing?.abort()
    void output?.ctx.close()
  })
  return { beginPlayback, stopPlayback:() => playing?.abort(), mix, choosing, choose, unavailable, receiverNoise, playbackNoise,
    level:() => output?.level() ?? 0,
    speak:(url:string,local:boolean,signal:AbortSignal,options?:PlaybackOptions) => output?.speak(url,local,signal,options),
  }
}
export type Mixer = ReturnType<typeof useAudio>
