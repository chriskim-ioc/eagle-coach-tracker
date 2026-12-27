// Urgency badge for deadline indicators. Shows green, yellow, or red.
<script setup lang="ts">
import { computed } from 'vue'
import type { Urgency } from '@shared/types'

const props = defineProps<{
  urgency: Urgency
}>()

const urgencyClasses = computed(() => {
  switch (props.urgency) {
    case 'red':
      return 'bg-urgency-red text-white'
    case 'yellow':
      return 'bg-urgency-yellow text-white'
    default:
      return 'bg-urgency-green text-white'
  }
})

const urgencyLabel = computed(() => {
  switch (props.urgency) {
    case 'red':
      return 'Urgent'
    case 'yellow':
      return 'Attention'
    default:
      return 'On Track'
  }
})
</script>

<template>
  <span
    :class="urgencyClasses"
    class="px-3 py-1 text-sm font-medium rounded-full inline-block"
  >
    {{ urgencyLabel }}
  </span>
</template>