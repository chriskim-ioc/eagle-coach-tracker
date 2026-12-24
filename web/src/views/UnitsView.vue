// Units view: lists and manages units.
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUnits } from '@/composables/useUnits'
import UnitForm from '@/components/units/UnitForm.vue'

const { units, isLoading, errorMessage, loadUnits } = useUnits()
const showForm = ref(false)

onMounted(() => {
  loadUnits()
})
</script>

<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6 text-brand-600">Units</h1>
    
    <button 
      @click="showForm = true"
      class="mb-4 px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700"
    >
      Add Unit
    </button>
    
    <UnitForm 
      v-if="showForm" 
      @saved="showForm = false; loadUnits()" 
      @cancel="showForm = false" 
    />
    
    <div v-if="isLoading" class="text-gray-600">Loading units...</div>
    <div v-else-if="errorMessage" class="text-red-600">{{ errorMessage }}</div>
    <div v-else class="space-y-4">
      <div v-for="unit in units" :key="unit.id" class="p-4 bg-white rounded-card shadow">
        <h2 class="font-semibold">{{ unit.troopNumber }}</h2>
        <p class="text-sm text-gray-600">{{ unit.councilDistrict }}</p>
      </div>
      <div v-if="units.length === 0" class="text-gray-500">No units yet.</div>
    </div>
  </div>
</template>