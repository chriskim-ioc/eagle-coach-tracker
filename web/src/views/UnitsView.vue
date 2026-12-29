// Units view: lists and manages units.
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUnits } from '@/composables/useUnits'
import { useUnitLinks } from '@/composables/useUnitLinks'
import UnitForm from '@/components/units/UnitForm.vue'
import type { Unit } from '@shared/types'

const { units, isLoading, errorMessage, loadUnits } = useUnits()
const { 
  generatedUrl, 
  showGeneratedUrl, 
  isGeneratingLink, 
  isRevokingLink,
  generateLink,
  revokeLink
} = useUnitLinks()

const showForm = ref(false)
const editingUnit = ref<Unit | null>(null)
const selectedUnitForLinks = ref<Unit | null>(null)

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

function showLinkManagement(unit: Unit) {
  selectedUnitForLinks.value = unit
  generatedUrl.value = ''
  showGeneratedUrl.value = false
}

function closeLinkManagement() {
  selectedUnitForLinks.value = null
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
          <div class="flex gap-2">
            <button 
              @click="showLinkManagement(unit)"
              class="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
            >
              Manage Links
            </button>
            <button 
              @click="handleEdit(unit)"
              class="px-3 py-1 text-sm bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            >
              Edit
            </button>
          </div>
        </div>
      </div>
      <div v-if="units.length === 0" class="text-gray-500">No units yet.</div>
    </div>
    
    <!-- Link Management Modal -->
    <div v-if="selectedUnitForLinks" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-card shadow-lg max-w-md w-full p-6">
        <h2 class="text-2xl font-bold mb-4 text-brand-600">Unit Link Management</h2>
        <p class="text-gray-700 mb-4">Troop {{ selectedUnitForLinks.troopNumber }}</p>
        
        <div class="space-y-4">
          <button
            @click="generateLink(selectedUnitForLinks.id)"
            :disabled="isGeneratingLink"
            class="w-full px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700 disabled:opacity-50"
          >
            {{ isGeneratingLink ? 'Generating...' : 'Generate New Link' }}
          </button>
          
          <div v-if="showGeneratedUrl" class="bg-green-50 border border-green-200 rounded-lg p-4">
            <p class="text-sm font-medium text-green-800 mb-2">New link generated:</p>
            <code class="text-xs bg-white p-2 rounded block break-all">{{ generatedUrl }}</code>
            <button
              @click="revokeLink(selectedUnitForLinks.id)"
              :disabled="isRevokingLink"
              class="mt-3 w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
            >
              {{ isRevokingLink ? 'Revoking...' : 'Revoke This Link' }}
            </button>
          </div>
        </div>
        
        <button
          @click="closeLinkManagement"
          class="mt-6 w-full px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>