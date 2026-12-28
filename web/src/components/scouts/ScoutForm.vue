// Scout form: collects scout details and creates the record via createScout.
<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { createScout } from '@/lib/api/scouts'
import { eagleDeadline } from '@shared/logic'
import type { Unit } from '@shared/types'

const props = defineProps<{
  units: Unit[]
}>()

const emit = defineEmits<{
  saved: []
  cancel: []
}>()

const authStore = useAuthStore()
const firstName = ref('')
const lastName = ref('')
const unitId = ref('')
const dateOfBirth = ref('')
const email = ref('')
const parentName = ref('')
const parentEmail = ref('')
const error = ref<string | null>(null)

async function handleSubmit() {
  if (!authStore.user) return
  
  error.value = null
  
  try {
    const deadline = eagleDeadline(dateOfBirth.value)
    
    await createScout({
      coachId: authStore.user.uid,
      firstName: firstName.value,
      lastName: lastName.value,
      unitId: unitId.value,
      dateOfBirth: dateOfBirth.value,
      email: email.value || undefined,
      parentName: parentName.value || undefined,
      parentEmail: parentEmail.value || undefined,
      eagleDeadline: deadline,
      stage: 'collecting_documents',
      stageDates: {},
      requirements: {},
      scoutTokenHash: '',
    })
    emit('saved')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to save scout'
  }
}
</script>

<template>
  <div class="p-4 bg-white rounded-card shadow mb-4">
    <h2 class="text-xl font-semibold mb-4">Add Scout</h2>
    
    <form @submit.prevent="handleSubmit">
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">First Name *</label>
        <input 
          v-model="firstName" 
          required
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Last Name *</label>
        <input 
          v-model="lastName" 
          required
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Unit *</label>
        <select 
          v-model="unitId" 
          required
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        >
          <option value="">Select a unit</option>
          <option v-for="unit in props.units" :key="unit.id" :value="unit.id">
            {{ unit.troopNumber }}
          </option>
        </select>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Date of Birth *</label>
        <input 
          v-model="dateOfBirth" 
          type="date"
          required
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Email</label>
        <input 
          v-model="email" 
          type="email"
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Parent Name</label>
        <input 
          v-model="parentName" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Parent Email</label>
        <input 
          v-model="parentEmail" 
          type="email"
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