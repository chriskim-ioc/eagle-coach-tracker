// Progress bar showing completion percentage.
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  percent: number
}>()

const barWidth = computed(() => {
  return Math.min(Math.max(props.percent, 0), 100)
})
</script>

<template>
  <div class="w-full bg-gray-200 rounded-full h-3">
    <div
      :style="{ width: barWidth + '%' }"
      class="bg-brand-600 h-3 rounded-full transition-all"
    ></div>
  </div>
</template>