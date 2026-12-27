// Status chip for requirement statuses. Shows label and color.
<script setup lang="ts">
import { computed } from 'vue'
import { STATUS_LABELS, REQUIREMENT_STATUSES } from '@shared/constants'
import type { RequirementStatus } from '@shared/types'

const props = defineProps<{
  status: RequirementStatus
}>()

const statusClasses = computed(() => {
  switch (props.status) {
    case 'complete':
      return 'bg-status-complete text-white'
    case 'submitted':
      return 'bg-status-submitted text-white'
    case 'under_review':
      return 'bg-status-under-review text-white'
    case 'needs_correction':
      return 'bg-status-needs-correction text-white'
    default:
      return 'bg-status-not-submitted text-white'
  }
})

const statusLabel = computed(() => {
  return STATUS_LABELS[props.status] || props.status
})

// Validate status prop
if (!REQUIREMENT_STATUSES.includes(props.status)) {
  console.warn(`Invalid status: ${props.status}`)
}
</script>

<template>
  <span
    :class="statusClasses"
    class="px-3 py-1 text-sm font-medium rounded-full inline-block"
  >
    {{ statusLabel }}
  </span>
</template>