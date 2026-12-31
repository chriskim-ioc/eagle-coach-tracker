// Requirements table with edit popup for managing requirement status, messages, and notes.
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useScouts } from '@/composables/useScouts'
import { useAuthStore } from '@/stores/auth'
import type { Requirement, RequirementKey } from '@shared/types'
import { REQUIREMENT_LABELS, REQUIREMENT_STATUSES } from '@shared/constants'
import { needsAttention } from '@shared/logic'

const props = defineProps<{
  scoutId: string
  requirements: Requirement[]
}>()

const emit = defineEmits<{
  requirementUpdated: []
}>()

const authStore = useAuthStore()
const { saveRequirement } = useScouts()

const editingRequirement = ref<Requirement | null>(null)
const showEditModal = ref(false)
const isSaving = ref(false)

const editedRequirement = ref<{
  status: typeof REQUIREMENT_STATUSES[number]
  message: string
  notes: string
}>({
  status: 'not_submitted',
  message: '',
  notes: '',
})

const attentionItems = computed(() => needsAttention(props.requirements))

function startEditing(requirement: Requirement) {
  editingRequirement.value = requirement
  editedRequirement.value = {
    status: requirement.status,
    message: requirement.message || '',
    notes: requirement.notes || '',
  }
  showEditModal.value = true
}

function cancelEditing() {
  showEditModal.value = false
  editingRequirement.value = null
}

async function saveRequirementEdit() {
  if (!authStore.user || !editingRequirement.value) return
  
  // Validate: needs_correction requires a message
  if (editedRequirement.value.status === 'needs_correction' && !editedRequirement.value.message.trim()) {
    alert('A message is required when marking a requirement as needs correction.')
    return
  }
  
  isSaving.value = true
  
  try {
    // Build updates object
    const updates: Partial<Requirement> = {
      status: editedRequirement.value.status,
    }
    
    // Only include message if status is needs_correction
    if (editedRequirement.value.status === 'needs_correction') {
      updates.message = editedRequirement.value.message
    }
    
    // Only include notes if they have a value
    if (editedRequirement.value.notes) {
      updates.notes = editedRequirement.value.notes
    }
    
    await saveRequirement(
      props.scoutId,
      editingRequirement.value.id,
      updates,
      authStore.user.uid
    )
    
    // Emit event to reload requirements
    emit('requirementUpdated')
    
    showEditModal.value = false
    editingRequirement.value = null
  } catch (error) {
    alert('Failed to save requirement: ' + (error instanceof Error ? error.message : 'Unknown error'))
  } finally {
    isSaving.value = false
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'complete':
      return 'bg-green-100 text-green-800'
    case 'submitted':
      return 'bg-blue-100 text-blue-800'
    case 'under_review':
      return 'bg-yellow-100 text-yellow-800'
    case 'needs_correction':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}
</script>

<template>
  <div class="bg-white rounded-card shadow p-6">
    <h3 class="text-xl font-semibold mb-4">Requirements</h3>
    
    <!-- Attention Banner -->
    <div v-if="attentionItems.length > 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
      <h4 class="text-sm font-semibold text-yellow-800 mb-2">Needs Attention</h4>
      <p class="text-xs text-yellow-700 mb-2">The following requirements need correction:</p>
      <ul class="list-disc list-inside text-yellow-700 space-y-1 text-sm">
        <li v-for="item in attentionItems" :key="item.id">
          {{ REQUIREMENT_LABELS[item.key as RequirementKey] }}
          <span v-if="item.message" class="text-xs"> — {{ item.message }}</span>
        </li>
      </ul>
    </div>
    
    <!-- Requirements Table -->
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Requirement
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Has Message
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Has Notes
            </th>
            <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="req in requirements" :key="req.id" class="hover:bg-gray-50">
            <td class="px-4 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">
                {{ REQUIREMENT_LABELS[req.key as RequirementKey] }}
              </div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap">
              <span 
                :class="getStatusColor(req.status)"
                class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
              >
                {{ req.status.replace('_', ' ') }}
              </span>
            </td>
            <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
              <span v-if="req.message" class="text-green-600">✓</span>
              <span v-else class="text-gray-400">—</span>
            </td>
            <td class="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
              <span v-if="req.notes" class="text-green-600">✓</span>
              <span v-else class="text-gray-400">—</span>
            </td>
            <td class="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button
                @click="startEditing(req)"
                class="text-brand-600 hover:text-brand-900 hover:underline"
              >
                Edit
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Edit Modal -->
    <div v-if="showEditModal && editingRequirement" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-card shadow-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-xl font-semibold mb-4">
          Edit Requirement
        </h3>
        <p class="text-gray-700 mb-4 font-medium">
          {{ REQUIREMENT_LABELS[editingRequirement.key as RequirementKey] }}
        </p>
        
        <div class="space-y-4">
          <!-- Status Dropdown -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select 
              v-model="editedRequirement.status"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
            >
              <option v-for="status in REQUIREMENT_STATUSES" :key="status" :value="status">
                {{ status.replace('_', ' ') }}
              </option>
            </select>
          </div>
          
          <!-- Message to Scout -->
          <div v-if="editedRequirement.status === 'needs_correction'">
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Message to Scout <span class="text-red-600">*</span>
            </label>
            <textarea 
              v-model="editedRequirement.message"
              rows="3"
              placeholder="Explain what needs to be corrected..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
              required
            ></textarea>
          </div>
          
          <!-- Coach Notes -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Coach Notes (private)</label>
            <textarea 
              v-model="editedRequirement.notes"
              rows="2"
              placeholder="Private notes for this requirement..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
            ></textarea>
          </div>
        </div>
        
        <div class="flex gap-3 mt-6">
          <button
            @click="saveRequirementEdit"
            :disabled="isSaving"
            class="flex-1 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {{ isSaving ? 'Saving...' : 'Save' }}
          </button>
          <button
            @click="cancelEditing"
            :disabled="isSaving"
            class="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>