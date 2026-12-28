// Scouts view: lists and manages scouts.
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useScouts } from '@/composables/useScouts'
import { useUnits } from '@/composables/useUnits'
import ScoutForm from '@/components/scouts/ScoutForm.vue'

const { scouts, isLoading, errorMessage, loadScouts } = useScouts()
const { units, loadUnits } = useUnits()
const showForm = ref(false)

onMounted(() => {
  loadScouts()
  loadUnits()
})
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6 text-brand-600">Scouts</h1>
    
    <button 
      @click="showForm = true"
      class="mb-4 px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700"
    >
      Add Scout
    </button>
    
    <ScoutForm 
      v-if="showForm" 
      :units="units"
      @saved="showForm = false; loadScouts()" 
      @cancel="showForm = false" 
    />
    
    <div v-if="isLoading" class="text-gray-600">Loading scouts...</div>
    <div v-else-if="errorMessage" class="text-red-600">{{ errorMessage }}</div>
    <div v-else class="overflow-x-auto">
      <table class="min-w-full bg-white rounded-card shadow">
        <thead>
          <tr class="bg-gray-100">
            <th class="px-4 py-2 text-left">Name</th>
            <th class="px-4 py-2 text-left">Unit</th>
            <th class="px-4 py-2 text-left">Stage</th>
            <th class="px-4 py-2 text-left">Deadline</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="scout in scouts" :key="scout.id" class="border-t">
            <td class="px-4 py-2">{{ scout.firstName }} {{ scout.lastName }}</td>
            <td class="px-4 py-2">{{ scout.unitId }}</td>
            <td class="px-4 py-2">{{ scout.stage }}</td>
            <td class="px-4 py-2">{{ scout.eagleDeadline }}</td>
          </tr>
          <tr v-if="scouts.length === 0">
            <td colspan="4" class="px-4 py-2 text-gray-500">No scouts yet.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>