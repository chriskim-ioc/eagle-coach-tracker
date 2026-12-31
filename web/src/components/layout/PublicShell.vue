// Public shell: bare header layout for public link pages with no navigation links.
<script setup lang="ts">
</script>

<template>
  <div class="min-h-screen flex flex-col bg-gray-50">
    <!-- Header with app name only (no links) -->
    <header class="bg-white border-b border-gray-200">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <h1 class="text-xl font-bold text-brand-600">Eagle Coach Tracker</h1>
      </div>
    </header>
    
    <!-- Main content -->
    <main class="flex-1">
      <slot />
    </main>
    
    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200 mt-auto">
      <div class="max-w-4xl mx-auto px-4 py-4 text-center text-sm text-gray-600">
        Eagle Scout Rank Tracker
      </div>
    </footer>
  </div>
</template>