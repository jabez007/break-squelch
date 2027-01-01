<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { Download, Upload } from '@lucide/vue'
import { type Game, objectives } from './game.ts'
import { encode, decode, maxBytes, UnsupportedSaveError } from './save.ts'

const props = defineProps<{ game: Game }>()
defineEmits<{ restore: [game: Game] }>()
const preview = shallowRef<Game>()
const error = ref('')
const picker = ref<HTMLInputElement>()
let latestImport = 0

async function download() {
  error.value = ''
  try {
    const raw = await encode(props.game)
    const link = document.createElement('a')
    link.download = 'break-squelch.json'
    link.href = URL.createObjectURL(new Blob([raw], {type:'application/json'}))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  } catch {
    error.value = 'Could not create a backup. Keep this tab open and try again.'
  }
}

async function load() {
  const input = picker.value
  const file = input?.files?.[0]
  if (!input || !file) return
  const request = ++latestImport
  input.value = ''
  error.value = ''
  preview.value = undefined
  try {
    if (file.size > maxBytes) throw Error('File too large')
    const game = await decode(await file.text())
    if (request === latestImport) preview.value = game
  } catch (cause) {
    if (request !== latestImport) return
    error.value = cause instanceof UnsupportedSaveError ? cause.message
      : 'Invalid or incompatible Break-Squelch save. Your progress is unchanged.'
  }
}
</script>

<template>
  <h3>Local progress</h3>
  <p>Clearing browser data removes your save. Export a copy to keep it or play on another device.</p>
  <div class="actions">
    <button @click="download"><Download /> Export save</button>
    <input ref="picker" hidden type="file" accept=".json" @change="load">
    <button @click="picker?.click()"><Upload /> Import save</button>
  </div>
  <p v-if="error" role="alert">{{ error }}</p>
  <template v-if="preview">
    <p>Replace progress with "{{ preview.region?.toolkit?.active ? 'Operator’s toolkit' : preview.region?.watch ? 'Standing Watch' : preview.region?.echo ? 'Echoes of Yesterday' : preview.region?.traffic ? 'Messages That Matter' : preview.region ? 'The Regional Network' : objectives[preview.step] || 'Mission complete' }}"?</p>
    <div class="actions">
      <button class="primary" @click="$emit('restore', preview)">Replace progress</button>
      <button @click="preview = undefined">Cancel</button>
    </div>
  </template>
</template>
