// Button with variants and loading state. Used everywhere for actions.
<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'danger'
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
}>(), {
  variant: 'primary',
  loading: false,
  disabled: false,
  type: 'button',
})

defineEmits<{ click: [] }>()

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return 'bg-white border border-brand-600 text-brand-600 hover:bg-brand-50'
    case 'danger':
      return 'bg-status-needs-correction text-white hover:opacity-90'
    default:
      return 'bg-brand-600 text-white hover:bg-brand-700'
  }
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="variantClasses"
    class="px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <span v-if="loading">Working...</span>
    <slot v-else />
  </button>
</template>