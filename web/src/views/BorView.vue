<script setup lang="ts">
// Placeholder for the Board of Review entry page. Built in T2.4.
const props = defineProps<{ token: string }>()
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50">
    <div class="text-center">
      <h1 class="text-2xl font-bold text-gray-800">Board of Review</h1>
      <p class="mt-2 text-gray-600">Token: {{ props.token }}</p>
    </div>
  </div>
</template>