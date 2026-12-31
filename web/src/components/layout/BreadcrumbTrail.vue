// Breadcrumb trail: displays navigation breadcrumb with links and current page.
<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

interface BreadcrumbItem {
  label: string
  to?: RouteLocationRaw
}

defineProps<{
  items: BreadcrumbItem[]
}>()
</script>

<template>
  <nav aria-label="Breadcrumb" class="mb-4">
    <ol class="flex items-center gap-2 text-sm">
      <li v-for="(item, index) in items" :key="index" class="flex items-center gap-2">
        <RouterLink
          v-if="item.to && index < items.length - 1"
          :to="item.to"
          class="text-brand-600 hover:text-brand-700 transition-colors"
        >
          {{ item.label }}
        </RouterLink>
        <span v-else class="text-gray-700 font-medium">
          {{ item.label }}
        </span>
        
        <span v-if="index < items.length - 1" class="text-gray-400">/</span>
      </li>
    </ol>
  </nav>
</template>