<script setup lang="ts">
import { computed } from 'vue'
import { Zap, Power, Lightbulb, ArrowRight, CircuitBoard } from '@lucide/vue'
import { circuit, probes, type Bench, type BenchAction } from './bench.ts'

const props = defineProps<{ bench: Bench }>()
defineEmits<{ operate: [action: BenchAction], done: [] }>()
const reading = computed(() => circuit(props.bench))
</script>

<template>
  <section class="instrument">
    <div class="row">
      <h2 tabindex="-1"><CircuitBoard /> {{ bench.supply }} V power circuit</h2>
      <button :class="{ live: bench.on }" :data-next="!reading.amps ? '' : undefined" @click="$emit('operate', 'power')">
        <Power /> Power {{ bench.on ? 'on' : 'off' }}
      </button>
    </div>
    <p>Tap a test point to measure DC voltage relative to the negative terminal.</p>
    <div class="meter row mono" aria-live="polite">
      <span>{{ probes[bench.probe] || 'DC voltmeter' }}</span>
      <strong>{{ bench.probe < 0 ? '––.–' : reading.volts[bench.probe].toFixed(1) }} V</strong>
      <span>{{ reading.amps.toFixed(3) }} A</span>
    </div>
    <div class="board">
      <div class="points">
        <button v-for="(label, i) in probes" :key="label" :aria-pressed="bench.probe === i"
                @click="$emit('operate', i)">
          {{ label }}
          <span class="mono">{{ bench.measured[i] ? reading.volts[i] + ' V' : '· · ·' }}</span>
        </button>
      </div>
      <div class="wire"><span>Fuse</span><span>Lead</span></div>
      <div class="return"><Zap /> {{ bench.supply }} V <span></span>{{ bench.resistance }} Ω load</div>
    </div>
    <p role="status" class="feedback">{{ bench.message || (reading.amps ? 'Current flows through the load.' : 'No current reaches the load.') }}</p>
    <p v-if="reading.amps && !bench.prediction && bench.supply === 12 && bench.resistance === 24">
      Try an experiment. If you switch to 48 Ω, what will happen to the current?
    </p>
    <div class="actions">
      <template v-if="!bench.diagnosed">
        <button @click="$emit('operate', 'Fuse')">Open fuse</button>
        <button @click="$emit('operate', 'Lead')">Broken lead</button>
        <button class="quiet" @click="$emit('operate', 'hint')"><Lightbulb /> Hint</button>
      </template>
      <button v-else-if="!bench.fixed" class="primary" @click="$emit('operate', 'fit')">
        Fit spare {{ bench.fault.toLowerCase() }}
      </button>
      <template v-else-if="reading.amps">
        <template v-if="!bench.prediction && bench.supply === 12 && bench.resistance === 24">
          <button @click="$emit('operate', 'halve')">It will halve</button>
          <button @click="$emit('operate', 'double')">It will double</button>
        </template>
        <button v-else @click="$emit('operate', 'load')">Try {{ bench.resistance === 24 ? 48 : 24 }} Ω</button>
        <button data-next class="primary" @click="$emit('done')">Continue <ArrowRight /></button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.meter { background:#0a1419; border: 1px solid #466062; color:var(--green); padding:14px; border-radius:6px; flex-wrap:wrap }
.meter strong { font-size: clamp(22px, 3vw, 36px); }
.board { padding: 24px 3% 16px; background: radial-gradient(#46535a 1px, transparent 1px) 0 0/16px 16px; }
.points { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12% }
.points button { flex-direction: column; padding: 8px; z-index:1 }
.wire, .return { margin: 0 12%; display:flex; align-items:center; justify-content: space-around }
.wire { margin-top:-8px; padding-top:24px; border: solid var(--gold); border-width:0 2px; background:linear-gradient(var(--gold),var(--gold)) 50% 24px/100% 2px no-repeat }
.wire span { padding:3px 12px; margin-top:-12px; background:#293742; border:1px solid var(--gold); border-radius:4px }
.return { padding-top:14px; gap:6px; border:solid #8596a3; border-width:0 2px; padding-inline:6px }
.return span { flex:1; height:2px; background:#8596a3 }
@media(max-width:560px){ .points{gap:4px} .return,.wire{margin-inline:16%} .return{font-size:13px} }
</style>
