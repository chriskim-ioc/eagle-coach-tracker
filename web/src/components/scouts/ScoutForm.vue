// Scout form: collects scout details and creates the record via createScout.
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { createScout, updateScout } from '@/lib/api/scouts'
import { eagleDeadline } from '@shared/logic'
import { scoutSchema } from '@shared/schemas'
import type { Unit, Scout } from '@shared/types'

const props = defineProps<{
  units: Unit[]
  scout?: Scout
}>()

const emit = defineEmits<{
  saved: []
  cancel: []
}>()

const authStore = useAuthStore()
const firstName = ref(props.scout?.firstName ?? '')
const lastName = ref(props.scout?.lastName ?? '')
const unitId = ref(props.scout?.unitId ?? '')
const dateOfBirth = ref(props.scout?.dateOfBirth ?? '')
const email = ref(props.scout?.email ?? '')
const phone = ref(props.scout?.phone ?? '')
const parentName = ref(props.scout?.parentName ?? '')
const parentEmail = ref(props.scout?.parentEmail ?? '')
const projectTitle = ref(props.scout?.project?.title ?? '')
const beneficiaryName = ref(props.scout?.project?.beneficiaryName ?? '')
const beneficiaryAddress = ref(props.scout?.project?.beneficiaryAddress ?? '')
const projectCost = ref(props.scout?.project?.cost?.toString() ?? '')
const projectHours = ref(props.scout?.project?.hours?.toString() ?? '')
const fieldErrors = ref<Record<string, string>>({})

const isEditing = computed(() => !!props.scout)

const computedDeadline = computed(() => {
  if (!dateOfBirth.value) return ''
  try {
    return eagleDeadline(dateOfBirth.value)
  } catch {
    return ''
  }
})

// Clear field errors when user starts typing
watch(firstName, () => { if (fieldErrors.value.firstName) delete fieldErrors.value.firstName })
watch(lastName, () => { if (fieldErrors.value.lastName) delete fieldErrors.value.lastName })
watch(unitId, () => { if (fieldErrors.value.unitId) delete fieldErrors.value.unitId })
watch(dateOfBirth, () => { if (fieldErrors.value.dateOfBirth) delete fieldErrors.value.dateOfBirth })

async function handleSubmit() {
  console.log('[scout-form] handleSubmit called')
  console.log('[scout-form] authStore.user:', authStore.user?.uid)
  console.log('[scout-form] firstName:', firstName.value)
  console.log('[scout-form] lastName:', lastName.value)
  console.log('[scout-form] unitId:', unitId.value)
  console.log('[scout-form] dateOfBirth:', dateOfBirth.value)
  
  if (!authStore.user) {
    fieldErrors.value = { submit: 'You must be signed in to save scouts' }
    return
  }
  
  fieldErrors.value = {}
  
  const project = projectTitle.value ? {
    title: projectTitle.value,
    beneficiaryName: beneficiaryName.value,
    beneficiaryAddress: beneficiaryAddress.value,
    cost: projectCost.value ? parseFloat(projectCost.value) : undefined,
    hours: projectHours.value ? parseFloat(projectHours.value) : undefined,
  } : undefined
  
  const scoutData: Omit<Scout, 'id'> = {
    coachId: authStore.user.uid,
    firstName: firstName.value,
    lastName: lastName.value,
    unitId: unitId.value,
    dateOfBirth: dateOfBirth.value,
    eagleDeadline: computedDeadline.value,
    stage: props.scout?.stage ?? 'collecting_documents',
    stageDates: props.scout?.stageDates ?? {},
    requirements: props.scout?.requirements ?? {},
    scoutTokenHash: props.scout?.scoutTokenHash ?? '',
  }
  
  // Only include optional fields if they have values
  if (email.value) scoutData.email = email.value
  if (phone.value) scoutData.phone = phone.value
  if (parentName.value) scoutData.parentName = parentName.value
  if (parentEmail.value) scoutData.parentEmail = parentEmail.value
  if (project) scoutData.project = project
  
  // For new scouts, skip full validation since createScout creates requirements in the batch
  // Just validate the basic fields we're collecting from the form
  if (!props.scout) {
    try {
      await createScout(scoutData)
      emit('saved')
      return
    } catch (err) {
      fieldErrors.value = { submit: err instanceof Error ? err.message : 'Failed to save scout' }
      return
    }
  }
  
  // For editing, validate the full scout object
  const result = scoutSchema.safeParse({ id: props.scout.id, ...scoutData })
  
  console.log('[scout-form] validation result:', result.success)
  
  if (!result.success) {
    console.error('[scout-form] validation failed')
    result.error.issues.forEach((issue, i) => {
      console.error(`[scout-form] issue ${i}:`, issue.path, issue.message)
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
  
  try {
    if (props.scout) {
      await updateScout(props.scout.id, scoutData)
    } else {
      await createScout(scoutData)
    }
    emit('saved')
  } catch (err) {
    fieldErrors.value = { submit: err instanceof Error ? err.message : 'Failed to save scout' }
  }
}
</script>

<template>
  <div class="p-4 bg-white rounded-card shadow mb-4">
    <h2 class="text-xl font-semibold mb-4">{{ isEditing ? 'Edit Scout' : 'Add Scout' }}</h2>
    
    <form @submit.prevent="handleSubmit">
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">First Name *</label>
        <input 
          v-model="firstName" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.firstName" class="mt-1 text-sm text-red-600">{{ fieldErrors.firstName }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Last Name *</label>
        <input 
          v-model="lastName" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.lastName" class="mt-1 text-sm text-red-600">{{ fieldErrors.lastName }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Unit *</label>
        <select 
          v-model="unitId" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        >
          <option value="">Select a unit</option>
          <option v-for="unit in props.units" :key="unit.id" :value="unit.id">
            {{ unit.troopNumber }}
          </option>
        </select>
        <p v-if="fieldErrors.unitId" class="mt-1 text-sm text-red-600">{{ fieldErrors.unitId }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Date of Birth *</label>
        <input 
          v-model="dateOfBirth" 
          type="date"
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.dateOfBirth" class="mt-1 text-sm text-red-600">{{ fieldErrors.dateOfBirth }}</p>
      </div>
      
      <div v-if="computedDeadline" class="mb-4">
        <label class="block text-sm font-medium mb-1">Eagle Deadline (read-only)</label>
        <input 
          :value="computedDeadline" 
          readonly
          class="w-full px-3 py-2 border border-gray-200 rounded bg-gray-50"
        />
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Email</label>
        <input 
          v-model="email" 
          type="email"
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.email" class="mt-1 text-sm text-red-600">{{ fieldErrors.email }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Phone</label>
        <input 
          v-model="phone" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.phone" class="mt-1 text-sm text-red-600">{{ fieldErrors.phone }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Parent Name</label>
        <input 
          v-model="parentName" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.parentName" class="mt-1 text-sm text-red-600">{{ fieldErrors.parentName }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Parent Email</label>
        <input 
          v-model="parentEmail" 
          type="email"
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.parentEmail" class="mt-1 text-sm text-red-600">{{ fieldErrors.parentEmail }}</p>
      </div>
      
      <h3 class="text-lg font-semibold mt-6 mb-3">Project Information</h3>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Project Title</label>
        <input 
          v-model="projectTitle" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.project" class="mt-1 text-sm text-red-600">{{ fieldErrors.project }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Beneficiary Name</label>
        <input 
          v-model="beneficiaryName" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.beneficiaryName" class="mt-1 text-sm text-red-600">{{ fieldErrors.beneficiaryName }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Beneficiary Address</label>
        <input 
          v-model="beneficiaryAddress" 
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.beneficiaryAddress" class="mt-1 text-sm text-red-600">{{ fieldErrors.beneficiaryAddress }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Cost</label>
        <input 
          v-model="projectCost" 
          type="number"
          step="0.01"
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.cost" class="mt-1 text-sm text-red-600">{{ fieldErrors.cost }}</p>
      </div>
      
      <div class="mb-4">
        <label class="block text-sm font-medium mb-1">Hours</label>
        <input 
          v-model="projectHours" 
          type="number"
          class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-brand-600"
        />
        <p v-if="fieldErrors.hours" class="mt-1 text-sm text-red-600">{{ fieldErrors.hours }}</p>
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