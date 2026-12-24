// App home view: shows welcome message for authorized coaches.
<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

function goToUnits() {
  router.push({ name: 'units' })
}

function goToScouts() {
  router.push({ name: 'scouts' })
}
</script>

<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-4 text-brand-600">
      Welcome, {{ authStore.coach?.name }}
    </h1>
    
    <div class="grid gap-4 md:grid-cols-2">
      <button 
        @click="goToUnits"
        class="p-6 bg-white rounded-card shadow hover:shadow-md transition"
      >
        <h2 class="text-xl font-semibold mb-2">Units</h2>
        <p class="text-gray-600">Manage your scout units</p>
      </button>
      
      <button 
        @click="goToScouts"
        class="p-6 bg-white rounded-card shadow hover:shadow-md transition"
      >
        <h2 class="text-xl font-semibold mb-2">Scouts</h2>
        <p class="text-gray-600">Track Eagle Scout candidates</p>
      </button>
    </div>
    
    <button 
      @click="authStore.signOut()"
      class="mt-8 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
    >
      Sign Out
    </button>
  </div>
</template>