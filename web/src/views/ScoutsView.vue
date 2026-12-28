// Scouts view: lists and manages scouts.
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useScouts } from '@/composables/useScouts'
import { useUnits } from '@/composables/useUnits'
import ScoutForm from '@/components/scouts/ScoutForm.vue'
import type { Scout } from '@shared/types'

const { scouts, isLoading, errorMessage, loadScouts } = useScouts()
const { units, loadUnits } = useUnits()
const showForm = ref(false)
const editingScout = ref<Scout | null>(null)

onMounted(() => {
  loadScouts()
  loadUnits()
})

function getUnitName(unitId: string): string {
  const unit = units.value.find((u) => u.id === unitId)
  return unit ? `Troop ${unit.troopNumber}` : 'Unknown Unit'
}

function handleAdd() {
  editingScout.value = null
  showForm.value = true
}

function handleEdit(scout: Scout) {
  editingScout.value = scout
  showForm.value = true
}

function handleSaved() {
  showForm.value = false
  editingScout.value = null
  loadScouts()
}

function handleCancel() {
  showForm.value = false
  editingScout.value = null
}
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6 text-brand-600">Scouts</h1>
    
    <button 
      @click="handleAdd"
      class="mb-4 px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700"
    >
      Add Scout
    </button>
    
    <ScoutForm 
      v-if="showForm" 
      :units="units"
      :scout="editingScout"
      @saved="handleSaved" 
      @cancel="handleCancel" 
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
            <th class="px-4 py-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="scout in scouts" :key="scout.id" class="border-t">
            <td class="px-4 py-2">{{ scout.firstName }} {{ scout.lastName }}</td>
            <td class="px-4 py-2">{{ getUnitName(scout.unitId) }}</td>
            <td class="px-4 py-2">{{ scout.stage }}</td>
            <td class="px-4 py-2">{{ scout.eagleDeadline }}</td>
            <td class="px-4 py-2">
              <button 
                @click="handleEdit(scout)"
                class="px-3 py-1 text-sm bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
              >
                Edit
              </button>
            </td>
          </tr>
          <tr v-if="scouts.length === 0">
            <td colspan="5" class="px-4 py-2 text-gray-500">No scouts yet.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>