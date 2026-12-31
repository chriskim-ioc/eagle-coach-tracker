<script setup lang="ts">
// Home view with sign-in button and ping test for T0.6 and T1.2 verification.
import { ref } from 'vue'
import { pingServer } from '@/lib/api/system'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const pingResult = ref<string>('Not tested')
const isLoading = ref(false)

async function handlePing() {
  isLoading.value = true
  try {
    const result = await pingServer()
    pingResult.value = JSON.stringify(result)
  } catch (error) {
    pingResult.value = 'Error: ' + (error instanceof Error ? error.message : String(error))
  } finally {
    isLoading.value = false
  }
}

async function handleSignIn() {
  try {
    await authStore.signIn()
    router.push({ name: 'dashboard' })
  } catch (error) {
    console.error('Sign-in failed:', error)
  }
}

async function handleSignOut() {
  await authStore.signOut()
  router.push({ name: 'home' })
}
</script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-4 text-brand-600">Eagle Coach Tracker</h1>
    
    <div v-if="authStore.isLoading" class="mb-6">
      <p class="text-gray-600">Loading...</p>
    </div>
    
    <div v-else-if="!authStore.user" class="mb-6">
      <button 
        @click="handleSignIn"
        class="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700"
      >
        Sign in with Google
      </button>
    </div>
    
    <div v-else class="mb-6">
      <p class="text-gray-700 mb-2">Signed in as: {{ authStore.user.email }}</p>
      <button 
        @click="router.push({ name: 'dashboard' })"
        class="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700"
      >
        Go to Dashboard
      </button>
      <button 
        @click="handleSignOut"
        class="ml-2 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
      >
        Sign Out
      </button>
    </div>
    
    <div class="p-4 bg-white rounded-card shadow mb-6">
      <h2 class="font-semibold mb-2">Ping Test:</h2>
      <button 
        @click="handlePing"
        :disabled="isLoading"
        class="mb-2 px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 disabled:bg-gray-100"
      >
        {{ isLoading ? 'Testing...' : 'Test Ping Function' }}
      </button>
      <code class="block text-sm text-gray-700">{{ pingResult }}</code>
    </div>
  </div>
</template>