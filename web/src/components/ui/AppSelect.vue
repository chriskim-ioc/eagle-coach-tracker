// Select dropdown with label and error message. Supports v-model.
<script setup lang="ts">
withDefaults(defineProps<{
  modelValue: string
  label: string
  options: Array<{ value: string; label: string }>
  error?: string
  placeholder?: string
  required?: boolean
}>(), {
  error: '',
  placeholder: 'Select...',
  required: false,
})

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="space-y-1">
    <label class="block text-sm font-medium text-gray-700">
      {{ label }}
      <span v-if="required" class="text-status-needs-correction">*</span>
    </label>
    <select
      :value="modelValue"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
    >
      <option value="">{{ placeholder }}</option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
    <p v-if="error" class="text-sm text-status-needs-correction">{{ error }}</p>
  </div>
</template>