// Bottom tab bar: mobile navigation bar shown below md breakpoint.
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
  <nav
    aria-label="Bottom navigation"
    class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200"
  >
    <div class="flex justify-around items-center h-16">
      <RouterLink
        v-for="item in items"
        :key="item.routeName"
        :to="{ name: item.routeName }"
        :class="[
          'flex flex-col items-center justify-center flex-1 h-full text-sm font-medium transition-colors',
          isActive(item.routeName)
            ? 'text-brand-600'
            : 'text-gray-600 hover:text-gray-900'
        ]"
      >
        {{ item.label }}
      </RouterLink>
    </div>
  </nav>
</template>