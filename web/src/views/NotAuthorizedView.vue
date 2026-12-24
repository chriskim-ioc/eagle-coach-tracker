// Not authorized view: shown when user is signed in but has no coach record.
<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

async function handleSignOut() {
  await authStore.signOut()
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50">
    <div class="text-center max-w-md">
      <h1 class="text-3xl font-bold text-red-700 mb-4">Not Authorized</h1>
      <p class="text-gray-700 mb-6">
        Your account is not authorized to use Eagle Coach Tracker.
        Please contact your district administrator to request access.
      </p>
      <button 
        @click="handleSignOut"
        class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
      >
        Sign Out
      </button>
    </div>
  </div>
</template>