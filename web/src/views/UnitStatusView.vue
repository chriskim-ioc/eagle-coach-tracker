<script setup lang="ts">
// Placeholder for the unit leader status page. Built in T2.2.
const props = defineProps<{ token: string }>()
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50">
    <div class="text-center">
      <h1 class="text-2xl font-bold text-gray-800">Unit Status</h1>
      <p class="mt-2 text-gray-600">Token: {{ props.token }}</p>
    </div>
  </div>
</template>