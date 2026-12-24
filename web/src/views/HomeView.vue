<script setup lang="ts">
// Home view with ping test button for T0.6 verification.
import { ref } from 'vue'
import { pingServer } from '@/lib/api/system'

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
</script>

<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-4 text-brand-600">Eagle Coach Tracker</h1>
    
    <div class="mb-6">
      <button 
        @click="handlePing"
        :disabled="isLoading"
        class="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700 disabled:bg-gray-400"
      >
        {{ isLoading ? 'Testing...' : 'Test Ping Function' }}
      </button>
    </div>
    
    <div class="p-4 bg-white rounded-card shadow">
      <h2 class="font-semibold mb-2">Ping Result:</h2>
      <code class="text-sm text-gray-700">{{ pingResult }}</code>
    </div>
    
    <p class="mt-6 text-gray-700">
      TODO: Coach sign-in and dashboard will be added in task T1.2.
    </p>
  </div>
</template>