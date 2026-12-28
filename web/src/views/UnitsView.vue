// Units view: lists and manages units.
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUnits } from '@/composables/useUnits'
import UnitForm from '@/components/units/UnitForm.vue'
import type { Unit } from '@shared/types'

const { units, isLoading, errorMessage, loadUnits } = useUnits()
const showForm = ref(false)
const editingUnit = ref<Unit | null>(null)

onMounted(() => {
  loadUnits()
})

function handleAdd() {
  editingUnit.value = null
  showForm.value = true
}

function handleEdit(unit: Unit) {
  editingUnit.value = unit
  showForm.value = true
}

function handleSaved() {
  showForm.value = false
  editingUnit.value = null
  loadUnits()
}

function handleCancel() {
  showForm.value = false
  editingUnit.value = null
}
</script>

<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6 text-brand-600">Units</h1>
    
    <button 
      @click="handleAdd"
      class="mb-4 px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700"
    >
      Add Unit
    </button>
    
    <UnitForm 
      v-if="showForm" 
      :unit="editingUnit"
      @saved="handleSaved" 
      @cancel="handleCancel" 
    />
    
    <div v-if="isLoading" class="text-gray-600">Loading units...</div>
    <div v-else-if="errorMessage" class="text-red-600">{{ errorMessage }}</div>
    <div v-else class="space-y-4">
      <div v-for="unit in units" :key="unit.id" class="p-4 bg-white rounded-card shadow">
        <div class="flex justify-between items-start">
          <div>
            <h2 class="font-semibold">{{ unit.troopNumber }}</h2>
            <p class="text-sm text-gray-600">{{ unit.councilDistrict }}</p>
            <p class="text-sm text-gray-600">Leader: {{ unit.leaderName }}</p>
            <p class="text-sm text-gray-600">{{ unit.leaderEmail }}</p>
          </div>
          <button 
            @click="handleEdit(unit)"
            class="px-3 py-1 text-sm bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
          >
            Edit
          </button>
        </div>
      </div>
      <div v-if="units.length === 0" class="text-gray-500">No units yet.</div>
    </div>
  </div>
</template>