// App shell: main layout for coach app with top bar, main content area, and bottom tab bar for mobile.
<script setup lang="ts">
import NavLinks from './NavLinks.vue'
import UserMenu from './UserMenu.vue'
import BottomTabBar from './BottomTabBar.vue'
</script>

<template>
  <div class="min-h-screen flex flex-col bg-gray-50">
    <!-- Top bar (hidden on mobile) -->
    <header class="hidden md:block bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-6">
          <h1 class="text-xl font-bold text-brand-600">Eagle Coach Tracker</h1>
          <NavLinks />
        </div>
        <UserMenu />
      </div>
    </header>
    
    <!-- Main content area -->
    <main class="flex-1 pb-16 md:pb-0">
      <RouterView />
    </main>
    
    <!-- Bottom tab bar (mobile only) -->
    <BottomTabBar />
  </div>
</template>