// User menu: displays current user name and sign out button.
<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

async function signOut() {
  await authStore.signOut()
}
</script>

<template>
  <div class="flex items-center gap-4">
    <span v-if="authStore.user" class="text-sm text-gray-700">
      {{ authStore.user.displayName || authStore.user.email }}
    </span>
    <button
      @click="signOut"
      class="px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
    >
      Sign out
    </button>
  </div>
</template>