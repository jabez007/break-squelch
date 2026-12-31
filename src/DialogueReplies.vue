<script setup lang="ts" generic="Id extends string">
import type { DialogueReply } from './encounters.ts'

defineProps<{ replies:readonly DialogueReply<Id>[] }>()
defineEmits<{ choose:[id:Id,line:string] }>()
</script>

<template>
  <div class="actions">
    <button v-for="reply in replies" :key="reply.id" @click="$emit('choose',reply.id,reply.line)">
      {{ reply.label }}
    </button>
    <slot />
  </div>
</template>

<style scoped>
button { min-height:44px; text-align:left; white-space:normal }
</style>
