// Unit form: create or edit a unit. Validates with Zod schema.
<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { saveUnit } from '@/lib/api/units'
import type { Unit } from '@shared/types'

const emit = defineEmits<{
  saved: []
  cancel: []
}>()

const authStore = useAuthStore()
const troopNumber = ref('')
const councilDistrict = ref('')
const error = ref<string | null>(null)

async function handleSubmit() {
  if (!authStore.user) return
  
  error.value = null
  
  try {
    const unit: Unit = {
      id: crypto.randomUUID(),
      coachId: authStore.user.uid,
      troopNumber: troopNumber.value,
      councilDistrict: councilDistrict.value,
      leaderTokenHash: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    
    await saveUnit(unit)
    emit('saved')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to save unit'
  }
}
</script>

<template>
  <div class="p-4 bg-white rounded-card shadow mb-4">
    <h2 class="text-xl font-semibold mb-4">Add Unit</h2>
    
    <form @submit.prevent="handleSubmit">
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Troop Number *</label>
        <input 
          v-model="troopNumber" 
          required
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Council/District</label>
        <input 
          v-model="councilDistrict" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
      </div>
      
      <div v-if="error" class="mb-4 text-red-600 text-sm">{{ error }}</div>
      
      <div class="flex gap-2">
        <button 
          type="submit"
          class="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700"
        >
          Save
        </button>
        <button 
          type="button"
          @click="emit('cancel')"
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
</template>