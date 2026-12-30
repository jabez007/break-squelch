<script setup lang="ts">
import { computed, ref } from 'vue'
import { cards } from './cards.ts'
import { ready, resources, sheets } from './routing.ts'

const props = defineProps<{id:string,variant:'field'|'teach'}>()
const emit = defineEmits<{miss:[],file:[]}>()
const decision = computed(()=>cards[props.id][props.variant])
const choices = computed(()=>{
  const [,a,b] = decision.value
  return (a.length+props.id.length)%2 ? [b,a] : [a,b]
})
const rows = computed(()=>sheets[props.id]?.[props.variant] ?? [])
const selections = ref<string[]>(rows.value.map(()=>''))
const notice = ref('')
function send(choice:string) {
  if (selections.value.includes('')) {
    notice.value = 'Complete each line of the duty sheet first.'
    return
  }
  if (!ready(rows.value,selections.value)) notice.value = 'Recheck the assignments on the duty sheet.'
  else if (choice!==decision.value[1]) notice.value = 'Revise the recommendation.'
  else return emit('file')
  emit('miss')
}
</script>

<template>
  <p class="mono">US training · NCVEC 2026 to 2030 · Basin emergency arrangements give no US operating privileges. Regulatory and safety examples await specialist review.</p>
  <div class="paper">
    <p>{{ variant==='teach'?'Ben needs a recommendation for his next shift.':'The club needs a decision for the duty sheet.' }}</p>
    <p>{{ decision[0] }}</p>
  </div>
  <label v-for="([need],i) in rows" :key="need">{{ need }}
    <select v-model="selections[i]">
      <option disabled value="">Assign</option>
      <option v-for="value in resources(rows)" :key="value">{{ value }}</option>
    </select>
  </label>
  <button v-for="choice in choices" :key="choice" @click="send(choice)">{{ choice }}</button>
  <p class="feedback" role="status">{{ notice }}</p>
</template>
