<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { List, Scan } from '@lucide/vue'
import { dayPart } from '../home.ts'
import { localTime } from '../schedule.ts'
import { places, type Place, type Target } from './places.ts'

const props = defineProps<{ place:Place, approach?:Target, minute:number, highlight?:Target, hidden?:Target[], settled?:boolean, signed?:boolean, restLabel?:string, live?:boolean, exitLabel?:string }>()
const emit = defineEmits<{ use:[id:Target] }>()
const scene = computed(() => places[props.place])
const objects = computed(() => scene.value.points
  .filter(p => props.settled || (p.id !== 'rest' && p.id !== 'board'))
  .map(p => p.id === 'log' && props.signed ? {...p,label:'Your operating log'} : p)
  .map(p => p.id === 'rest' && props.restLabel ? {...p,label:props.restLabel} : p)
  .filter(p => !props.hidden?.includes(p.id))
  .map(p => p.id === 'exit' && props.exitLabel ? {...p,label:props.exitLabel} : p))
// The camera and input use one set of coordinates, even after resizing.
const aim = computed(() => scene.value.points.find(p => p.id === props.approach))
const surface = ref<HTMLElement>()
function returnFocus(id:Target) {
  const root = surface.value!
  const button = root.querySelector<HTMLButtonElement>('[data-object="'+id+'"]') ?? root.querySelector<HTMLButtonElement>('.target')
  button?.focus({preventScroll:true})
  root.scrollIntoView({block:'start'})
  button?.scrollIntoView({block:'nearest'})
}
defineExpose({returnFocus})
const suggested = computed(() => objects.value.find(p => p.id === props.highlight))
const list = ref(false)
const failed = ref(false)
const paused = ref(document.hidden)
function visibility() { paused.value = document.hidden }
onMounted(() => document.addEventListener('visibilitychange',visibility))
onUnmounted(() => document.removeEventListener('visibilitychange',visibility))
</script>

<template>
  <section ref="surface" class="world" :class="[place,dayPart(minute),{paused,approach:aim}]" :aria-hidden="aim ? true : undefined" :aria-label="'Explore ' + scene.name">
    <div v-if="!failed" class="painting" :style="aim && {'--x':aim.x+'%','--y':aim.y+'%'}">
      <img :src="scene.art" :alt="scene.alt" width="1942" height="809" fetchpriority="high" @error="failed=true">
      <div v-if="place==='Northlight' || place==='Depot' || place==='Ridge'" class="sky" :style="{'--art':'url('+scene.art+')'}" aria-hidden="true"></div>
      <div v-if="place==='Northlight' || place==='Depot'" class="panes" aria-hidden="true"></div>
      <slot name="layers" />
      <div v-if="!list && !aim" class="markers" aria-hidden="true">
        <span v-for="(p,i) in objects" :key="p.id" :style="{left:p.x+'%',top:p.y+'%'}">{{ i+1 }}</span>
      </div>
      <div class="weather"></div>
      <i v-if="place==='Northlight' && !live" class="unlit"></i>
      <i v-if="place==='Ridge'" class="cabinet" :class="{energized:live}"></i>
      <i v-if="live" class="lamp"></i>
    </div>
    <p v-else role="status">Illustration unavailable. {{ scene.alt }}</p>
    <div v-if="!aim" class="ident">
      <div><slot name="name"><strong>{{ scene.name }}</strong></slot><slot><span class="mono">{{ localTime(minute) }}</span></slot>
        <span v-if="suggested && !list && !failed" class="suggested" aria-hidden="true"><component :is="suggested.icon" />{{ suggested.label }}</span>
      </div>
      <button v-if="!failed && objects.length" @click="list=!list">
        <Scan v-if="list" /><List v-else /> {{ list ? 'Show hotspots' : 'List actions' }}
      </button>
    </div>
    <div v-if="!aim" :class="list || failed ? 'actions' : 'pins'">
      <button v-for="p in objects" :key="p.id" :data-object="p.id" :class="{ target:highlight===p.id }"
        :style="{ left:p.x+'%',top:p.y+'%' }" :aria-label="p.label" @click="emit('use',p.id)">
        <component :is="p.icon" /><span :class="{ right:p.x>68, below:p.y<35 }">{{ p.label }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.suggested,.markers { display:none }
/* Keep the bench lamp and the depot lantern warm. Only the view outside changes. */
.sky,.panes { position:absolute; inset:0; pointer-events:none }
.Northlight .sky {
  /* Trace the two narrow views between the lamp arms separately from the main window. */
  clip-path:polygon(14.3% 0,64.4% 0,64.4% 53%,55% 53%,55% 55%,14.3% 55%,14.3% 44%,20% 36%,18% 29%,14.3% 27%,14.3% 0,
    5.2% 0,5.2% 32.3%,8.8% 27%,9.3% 25%,9.4% 21%,10.4% 19.5%,10.4% 0,5.2% 0,
    5.2% 35%,8.8% 29.2%,9.2% 30%,5.2% 37.2%,5.2% 39.6%,10.4% 31%,10.4% 55%,5.6% 55%,5.2% 52%,5.2% 0);
  mask-image:linear-gradient(black 49%,transparent 57%);
}
.Northlight .panes {
  clip-path:polygon(69% .5%,81% 3%,81% 6.5%,78% 7%,76.6% 10%,73.5% 10%,71.5% 12%,69% 12%);
}
.Northlight:is(.Morning,.Afternoon) .panes {
  backdrop-filter:grayscale(1) blur(1.5px) brightness(1.7);
  background:linear-gradient(#0060aed1,#60bded9e 22%,#9ce3ff96 36%);
}
.Depot .panes {
  clip-path:polygon(58.4% 41%,64.9% 40.6%,64.9% 49.4%,58.4% 49.4%,58.4% 41%,70.3% 41%,72.6% 41%,72.6% 49.5%,70.3% 49.5%,70.3% 41%);
}
.Depot:is(.Morning,.Afternoon) .panes { backdrop-filter:grayscale(1) brightness(1.5); background:#377bb940 }
.Depot.Night .panes { backdrop-filter:grayscale(1) brightness(.7); background:#081b3240 }
.Ridge:is(.Morning,.Afternoon) img { filter:saturate(.7) }
:is(.Millcross,.Riverbend,.Quarry).Evening img { filter:sepia(.28) brightness(.83) }
:is(.Millcross,.Riverbend,.Quarry,.Ridge).Night img { filter:brightness(.66) }
.Ridge:not(.Evening) .sky {
  clip-path:polygon(23% 0,100% 0,100% 100%,29.5% 100%,29.5% 27%,27% 27%,27% 18%,32% 16%);
  mask-image:linear-gradient(black 43%,transparent 71%),radial-gradient(ellipse 17% 15% at 62% 53%,black 40%,transparent);
  background:radial-gradient(ellipse 6% 4% at 64.5% 38%,var(--horizon) 20%,transparent),
    linear-gradient(#0a2d5326,var(--horizon) 38%,transparent 59%),var(--art) center/100% 100%,var(--tint);
  background-blend-mode:normal,normal,luminosity;
}
.Ridge.Night .sky { --tint:#0b1424; --horizon:#11213bf5; filter:brightness(.72) }
.Ridge.Morning .sky { --daylight:#ffdbad; --tint:#857c75; --horizon:#ffdab5b3 }
.Ridge.Afternoon .sky { --daylight:#70c7f3; --tint:#3886b5; --horizon:#b2e4ffba }
.Ridge:is(.Morning,.Afternoon) .sky::before {
  content:''; position:absolute; inset:0;
  background:linear-gradient(var(--daylight) 13%,transparent 34%);
  /* Keep the tower visible through the daylight layer. */
  mask-image:radial-gradient(ellipse 10% 28% at 36% 17%,#0005,black 90%);
}
.Depot .sky {
  mask-image:radial-gradient(ellipse 83% 85% at 11% 0,black 50%,transparent 86%),
    radial-gradient(ellipse 14% 17% at 15% 66%,black 45%,transparent 90%);
}
.Depot:not(.Evening) .sky::before {
  content:''; position:absolute; inset:0;
  background:radial-gradient(ellipse 13% 14% at 15% 66%,var(--water),transparent);
}
.Depot:is(.Morning,.Afternoon) .sky::after {
  content:''; position:absolute; inset:0;
  background:linear-gradient(#8bc7e5ed 9%,transparent 29%);
  mask-image:radial-gradient(ellipse 9% 29% at 41% 10%,#0005,black);
}
.Depot.Morning { --water:#6593a54f }
.Depot.Afternoon { --water:#2676af6e }
.Depot.Night { --water:#0d26429b }
:is(.Morning,.Afternoon):not(.Ridge) .sky {
  backdrop-filter:grayscale(1) contrast(1.18) brightness(1.18);
  background:linear-gradient(#096db680,#76bbee67 21%,#ffe7b668 36%,#2c657531 55%);
}
.Afternoon:not(.Ridge) .sky { backdrop-filter:grayscale(1) brightness(1.78); background:linear-gradient(#0060aed1,#60bded9e 22%,#9ce3ff96 36%,#31667933 52%) }
.Night:not(.Ridge) .sky {
  backdrop-filter:grayscale(1) brightness(.75);
  background:radial-gradient(ellipse 7% 6% at 22% 36%,#182438b3,transparent),linear-gradient(#040e2077,#122845ac 36%,#11213645 57%);
}
.Night .sky::after {
  content:''; position:absolute; inset:0;
  background:radial-gradient(circle at 22% 14%,#eee 0 1px,transparent 1.6px),
    radial-gradient(circle at 26% 24%,#c5eeff 0 1px,transparent 1.8px),
    radial-gradient(circle at 39% 21%,#addaff 0 1px,transparent 1.4px),
    radial-gradient(circle at 43% 5%,#cff 0 1px,transparent 1.5px);
}
.Northlight.Night img { filter:brightness(.75) }
.Depot.Night .sky { background:radial-gradient(ellipse 7% 6% at 18% 44%,#1d2a3ddd,transparent),linear-gradient(#040e2077,#122845ac 40%,#11213645 57%) }
.Depot.Night img { filter:brightness(.65) }
.world { position:relative; isolation:isolate; background:#0a151c; --light-x:46%; --light-y:63% }
.painting { position:relative; overflow:hidden }
.painting img { display:block; width:100%; height:auto }
.painting::after { content:''; position:absolute; inset:0; background:linear-gradient(#081320aa,transparent 26%,transparent 78%,#08121a77) }
.ident { display:flex; justify-content:space-between; align-items:start; gap:6px; padding:clamp(9px,1.6vw,24px); text-shadow:0 2px 6px #000 }
.painting + .ident { z-index:1; position:absolute; inset:0 0 auto }
.ident :slotted(button) { background:#0b1821bd; font:500 12px var(--mono); padding:4px 8px; min-height:44px; margin-top:3px }
.ident strong { font:700 clamp(22px,2.8vw,42px)/1 var(--title); display:block }
.ident button,.pins button { background:#0b1821dd; border:1px solid #ffe1a88c; color:#fff0cd; box-shadow:0 2px 9px #0006 }
.ident button { padding:6px 12px }
.actions,p { padding:14px }
.pins button { z-index:1; position:absolute; translate:-50% -50%; width:44px; height:44px; padding:0; border-radius:50% }
.pins span { display:none; position:absolute; bottom:110%; background:#0b161ff5; color:#fff5df; white-space:nowrap; padding:5px 11px; border-radius:4px }
.pins .below { bottom:auto; top:110% }
.pins .right { right:0 }
.Northlight .pins button:nth-child(6) span { left:0 }
.pins button.target,.world button:is(:hover,:focus-visible) { background:#ffbc62; color:#1c170f; box-shadow:0 0 0 5px #ffc06944,0 2px 10px #0007; z-index:2 }
.pins button:is(:focus-visible,:hover) span { display:block }
.Ridge { --light-x:36.5%; --light-y:3.5% }
.Bellweather { --light-x:34%; --light-y:62% }
.lamp { position:absolute; left:var(--light-x); top:var(--light-y); width:8px; height:6px; background:#adffbc; box-shadow:0 0 15px 6px #6affaeae; border-radius:50% }
.Ridge .lamp { background:white; box-shadow:0 0 18px 9px #ff391f }
.weather { position:absolute; inset:0; pointer-events:none }
.Bellweather .weather { background:repeating-linear-gradient(107deg,transparent 0 17px,#dff7ff30 18px,transparent 19px 31px); width:42%; height:20%; mask-image:linear-gradient(black,transparent) }
@media(prefers-reduced-motion:no-preference){
  /* Enter a site once. Changing tools must not restart the arrival fade. */
  .world { animation:arrive .48s ease-out }
  .lamp { animation:blink 2s ease infinite alternate }
  .weather { background:radial-gradient(ellipse at 20% 25%,#ffb54820,transparent 41%); animation:glow 5s ease-in-out infinite alternate }
  /* Keep the lamp animated without blending a moving wash over the entire filtered window. */
  .Northlight .weather { animation:none; opacity:.6 }
  .Ridge .weather,.Depot .weather { background:radial-gradient(ellipse at 50% 50%,#bceaff24,transparent 40%); animation:drift 14s ease-in-out infinite alternate }
  .Bellweather .weather { animation:rain 1s linear infinite }
  .world.paused,.world.paused * { animation-play-state:paused }
}
@keyframes blink { to { opacity:.4 } }
@keyframes arrive { from { opacity:.2 } }
@keyframes glow { to { opacity:.2 } }
@keyframes drift { from { translate:-22% } to { translate:20% } }
@keyframes rain { to { background-position:-32px 0 } }
@media(max-width:960px){
  .suggested { display:flex; gap:6px; align-items:center; color:var(--gold); font-size:15px; margin-top:5px }
  .painting + .ident { position:static; align-items:center }
  .ident :slotted(span) { display:block; font-size:12px }
  .ident button { padding:6px 8px }
  .world { display:flex; flex-direction:column }
  .ident { order:-1 }
  .painting { aspect-ratio:1942/809 }
}
@media(max-width:960px),(pointer:coarse) {
  .markers { display:block }
  .markers span { z-index:2; position:absolute; translate:-50% -50%; background:#0b1821ee; color:#ffda9c; border:1px solid; width:24px; text-align:center; border-radius:50%; font:500 13px/22px var(--mono) }
  .pins { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr)); gap:6px; padding:10px; counter-reset:pin }
  .pins button { position:static; translate:none; min-height:48px; width:auto; height:auto; border-radius:5px; padding:6px 8px; font-size:15px; text-align:left; justify-content:flex-start; counter-increment:pin }
  .pins button::before { content:counter(pin); font:500 13px var(--mono) }
  .pins button svg { display:none }
  .pins button span { display:block; position:static; white-space:normal; color:inherit; background:none; padding:0 }
  .actions button,.ident button { min-height:44px }
}

/* Keep the painted device in the exposed part of the room beside the controls. */
.world.approach { position:fixed; inset:0; overflow:hidden; pointer-events:none; z-index:-1 }
.approach .painting {
  position:absolute; width:max(164vw,310vh); left:21vw; top:50%;
  translate:calc(0% - var(--x)) calc(0% - clamp(40%,var(--y),60%));
}
.approach::after { content:''; position:absolute; inset:0; background:linear-gradient(90deg,#09111225,#09111255 32%,#091112eb 80%) }
.cabinet { position:absolute; left:13.8%; top:54%; width:5.4%; height:6%; background:#190d09c9; border:1px solid #402416; border-radius:2px }
.cabinet.energized {
  border:none;
  background:radial-gradient(ellipse,#edffe0 0 8%,#73ffaecc 22%,#0dcb7799 42%,transparent 73%) 0 0 / 33.333% 100%;
  filter:drop-shadow(0 0 4px #7cfda0);
}
.unlit { position:absolute; inset:58.5% 48.5% 33% 31.6%; background:#14191cba; backdrop-filter:grayscale(1); border-radius:2px }
@media(prefers-reduced-motion:no-preference) {
  .approach .painting { animation:approach .3s ease-out; transform-origin:var(--x) var(--y) }
  @keyframes approach { from { transform:scale(.82); opacity:.45 } }
}
@media(max-width:960px) {
  .approach .painting { width:172%; left:clamp(26%,var(--x),74%); top:calc(44px + 5vh); translate:calc(0% - var(--x)) calc(0% - var(--y)) }
  :is(.Northlight,.Ridge) .pins { grid-template-columns:repeat(2,minmax(0,1fr)); padding:6px; gap:3px }
  :is(.Northlight,.Ridge) .pins button { border-radius:3px; font-size:14px; gap:7px; border:0; border-bottom:1px solid #554732; box-shadow:none; min-height:45px }
  :is(.Northlight,.Ridge) .pins button::before { color:var(--gold) }
  :is(.Northlight,.Ridge) .pins button:is(.target,:hover,:focus-visible)::before { color:inherit }
  .approach::after { background:linear-gradient(transparent 12vh,#091112 36vh) }
  .ident button { font-size:14px }
  .ident :slotted(button) { font-size:11px; gap:3px; padding-inline:5px }
  .ident .suggested { font-size:14px }
}
@media(max-width:420px) {
  .Northlight .markers span { width:18px; font-size:11px; line-height:16px }
}
@media(min-width:961px) and (pointer:fine) {
  :is(.Ridge,.Northlight) .pins span { pointer-events:none }
  :is(.Ridge,.Northlight) .pins button {
    background:#141b1ed4; border-color:#f6d9a7; box-shadow:0 0 0 4px #07121a61,0 4px 15px #0009;
  }
  :is(.Ridge,.Northlight) .pins .target,
  :is(.Ridge,.Northlight) .pins button:is(:hover,:focus-visible) {
    background:#ffc881; color:#201609; box-shadow:0 0 0 4px #20191188,0 0 0 5px #ffdaa1,0 2px 12px #15140f;
  }
  :is(.Ridge,.Northlight) .pins .target span { display:block; color:#ffd399; box-shadow:0 3px 8px #0007 }
  .pins:has(button:not(.target):is(:hover,:focus-visible)) .target span { display:none }
  .Northlight .pins [data-object="bench"] span { bottom:126% }
  .Northlight .pins :is([data-object="radio"],[data-object="log"]) span { bottom:auto; top:125% }
  .Northlight .pins [data-object="exit"] span { right:0 }
}
</style>
