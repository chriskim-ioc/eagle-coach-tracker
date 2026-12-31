// Navigation links: displays coach app navigation links with active state highlighting.
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { navItems, visibleNavItems } from '@/router/navigation'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const authStore = useAuthStore()

const isAdmin = computed(() => authStore.user?.role === 'admin')
const items = computed(() => visibleNavItems(navItems, isAdmin.value))

function isActive(routeName: string): boolean {
  return route.name === routeName
}
</script>

<template>
  <nav aria-label="Main navigation" class="flex gap-4">
    <RouterLink
      v-for="item in items"
      :key="item.routeName"
      :to="{ name: item.routeName }"
      :class="[
        'px-3 py-2 rounded-lg font-medium transition-colors',
        isActive(item.routeName)
          ? 'bg-brand-100 text-brand-700'
          : 'text-gray-700 hover:bg-gray-100'
      ]"
    >
      {{ item.label }}
    </RouterLink>
  </nav>
</template>