// Unit form: create or edit a unit. Validates with Zod schema and shows field-level errors.
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { saveUnit } from '@/lib/api/units'
import { unitSchema } from '@shared/schemas'
import type { Unit } from '@shared/types'

const props = defineProps<{
  unit?: Unit
}>()

const emit = defineEmits<{
  saved: []
  cancel: []
}>()

const authStore = useAuthStore()
const troopNumber = ref(props.unit?.troopNumber ?? '')
const councilDistrict = ref(props.unit?.councilDistrict ?? '')
const leaderName = ref(props.unit?.leaderName ?? '')
const leaderEmail = ref(props.unit?.leaderEmail ?? '')
const fieldErrors = ref<Record<string, string>>({})

const isEditing = computed(() => !!props.unit)

// Clear field errors when user starts typing
watch(troopNumber, () => {
  if (fieldErrors.value.troopNumber) delete fieldErrors.value.troopNumber
})
watch(councilDistrict, () => {
  if (fieldErrors.value.councilDistrict) delete fieldErrors.value.councilDistrict
})
watch(leaderName, () => {
  if (fieldErrors.value.leaderName) delete fieldErrors.value.leaderName
})
watch(leaderEmail, () => {
  if (fieldErrors.value.leaderEmail) delete fieldErrors.value.leaderEmail
})

async function handleSubmit() {
  console.log('[unit-form] handleSubmit called')
  console.log('[unit-form] authStore.user:', authStore.user)
  console.log('[unit-form] authStore.user?.uid:', authStore.user?.uid)
  console.log('[unit-form] troopNumber:', troopNumber.value)
  console.log('[unit-form] leaderName:', leaderName.value)
  console.log('[unit-form] leaderEmail:', leaderEmail.value)
  
  if (!authStore.user) {
    console.error('[unit-form] no authenticated user')
    fieldErrors.value = { submit: 'You must be signed in to save units' }
    return
  }
  
  fieldErrors.value = {}
  
  const today = new Date().toISOString().split('T')[0]
  
  const unitData: Unit = {
    id: props.unit?.id ?? crypto.randomUUID(),
    coachId: authStore.user.uid,
    troopNumber: troopNumber.value,
    councilDistrict: councilDistrict.value,
    leaderName: leaderName.value,
    leaderEmail: leaderEmail.value,
    leaderTokenHash: props.unit?.leaderTokenHash ?? '',
    createdAt: props.unit?.createdAt ?? today,
    updatedAt: today,
  }
  
  const result = unitSchema.safeParse(unitData)
  
  console.log('[unit-form] validation result:', result)
  
  if (!result.success) {
    console.error('[unit-form] validation failed')
    result.error.issues.forEach((issue, i) => {
      console.error(`[unit-form] issue ${i}:`, issue.path, issue.message)
    })
    const errors: Record<string, string> = {}
    result.error.issues.forEach((err) => {
      const field = err.path[0]
      if (typeof field === 'string') {
        errors[field] = err.message
      }
    })
    fieldErrors.value = errors
    return
  }
  
  console.log('[unit-form] validation passed, calling saveUnit')
  
  try {
    console.log('[unit-form] saving unit:', unitData)
    await saveUnit(unitData)
    console.log('[unit-form] save succeeded')
    emit('saved')
  } catch (err) {
    console.error('[unit-form] save failed:', err)
    fieldErrors.value = { submit: err instanceof Error ? err.message : 'Failed to save unit' }
  }
}
</script>

<template>
  <div class="p-4 bg-white rounded-card shadow mb-4">
    <h2 class="text-xl font-semibold mb-4">{{ isEditing ? 'Edit Unit' : 'Add Unit' }}</h2>
    
    <form @submit.prevent="handleSubmit">
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Troop Number *</label>
        <input 
          v-model="troopNumber" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.troopNumber" class="mt-1 text-sm text-red-600">{{ fieldErrors.troopNumber }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Council/District</label>
        <input 
          v-model="councilDistrict" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.councilDistrict" class="mt-1 text-sm text-red-600">{{ fieldErrors.councilDistrict }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Leader Name *</label>
        <input 
          v-model="leaderName" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.leaderName" class="mt-1 text-sm text-red-600">{{ fieldErrors.leaderName }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Leader Email *</label>
        <input 
          v-model="leaderEmail" 
          type="email"
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.leaderEmail" class="mt-1 text-sm text-red-600">{{ fieldErrors.leaderEmail }}</p>
      </div>
      
      <p v-if="fieldErrors.submit" class="mb-4 text-sm text-red-600">{{ fieldErrors.submit }}</p>
      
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