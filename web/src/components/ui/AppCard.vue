// Card container with optional header. Wraps content in consistent styling.
<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
}>(), {
  title: '',
})
</script>

<template>
  <div class="bg-white rounded-card shadow p-6">
    <h3 v-if="title" class="text-xl font-semibold mb-4">{{ title }}</h3>
    <slot />
  </div>
</template>