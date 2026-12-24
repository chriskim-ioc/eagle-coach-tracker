<script setup lang="ts">
// Catch-all route for unknown paths.
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50">
    <div class="text-center">
      <h1 class="text-3xl font-bold text-gray-800">Page not found</h1>
      <p class="mt-4 text-gray-600">The page you are looking for does not exist.</p>
      <RouterLink to="/" class="mt-6 inline-block text-blue-600 hover:underline"> Go home </RouterLink>
    </div>
  </div>
</template>