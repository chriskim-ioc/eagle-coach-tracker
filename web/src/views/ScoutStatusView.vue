<script setup lang="ts">
// Placeholder for the scout status page. Built in T1.11.
const props = defineProps<{ token: string }>()
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50">
    <div class="text-center">
      <h1 class="text-2xl font-bold text-gray-800">Scout Status</h1>
      <p class="mt-2 text-gray-600">Token: {{ props.token }}</p>
    </div>
  </div>
</template>