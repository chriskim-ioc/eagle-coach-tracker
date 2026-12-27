// Textarea with label and error message. Supports v-model.
<script setup lang="ts">
withDefaults(defineProps<{
  modelValue: string
  label: string
  error?: string
  placeholder?: string
  rows?: number
  required?: boolean
}>(), {
  error: '',
  placeholder: '',
  rows: 4,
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
    <textarea
      :value="modelValue"
      :rows="rows"
      :placeholder="placeholder"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
    ></textarea>
    <p v-if="error" class="text-sm text-status-needs-correction">{{ error }}</p>
  </div>
</template>