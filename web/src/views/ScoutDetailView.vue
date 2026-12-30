// Scout detail view: shows scout profile, requirement checklist with review controls, progress tracking, and stage transitions.
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useScouts } from '@/composables/useScouts'
import { useAuthStore } from '@/stores/auth'
import { getScout } from '@/lib/api/scouts'
import { getFunctions, httpsCallable } from 'firebase/functions'
import type { Scout, Requirement } from '@shared/types'
import { REQUIREMENT_LABELS, REQUIREMENT_STATUSES, STAGE_LABELS } from '@shared/constants'
import { progress, needsAttention, getNextStage, readyForCouncil } from '@shared/logic'
import BorLinkPanel from '@/components/scouts/BorLinkPanel.vue'
import BorDataPanel from '@/components/scouts/BorDataPanel.vue'

const route = useRoute()
const { requirements, isLoading, errorMessage, loadRequirements, saveRequirement, changeStage } = useScouts()
const authStore = useAuthStore()

const scout = ref<Scout | null>(null)
const editedRequirements = ref<Record<string, { status: string; message: string; notes: string }>>({})
const showDateDialog = ref(false)
const selectedStageDate = ref('')
const pendingStage = ref('')

// Link management state
const generatedUrl = ref('')
const showGeneratedUrl = ref(false)
const isGeneratingLink = ref(false)
const isRevokingLink = ref(false)

const progressSummary = computed(() => {
  if (requirements.value.length === 0) return { completed: 0, total: 8, percent: 0 }
  return progress(requirements.value)
})

const attentionItems = computed(() => {
  return needsAttention(requirements.value)
})

const nextStage = computed(() => {
  if (!scout.value) return null
  return getNextStage(scout.value.stage)
})

const isReady = computed(() => {
  return readyForCouncil(requirements.value)
})

const isEagleScout = computed(() => {
  if (!scout.value) return false
  return scout.value.stage === 'bor_passed' || scout.value.stage === 'done'
})

const eagleEarnedDate = computed(() => {
  if (!scout.value) return null
  return scout.value.stageDates?.bor_passed || null
})

onMounted(async () => {
  const scoutId = route.params.id as string
  
  try {
    // Load scout data
    const scoutData = await getScout(scoutId)
    if (!scoutData) {
      errorMessage.value = 'Scout not found'
      return
    }
    scout.value = scoutData
    
    // Load requirements
    await loadRequirements(scoutId)
    
    // Initialize edited requirements
    requirements.value.forEach(req => {
      editedRequirements.value[req.id] = {
        status: req.status,
        message: req.message || '',
        notes: req.notes || ''
      }
    })
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to load scout'
  }
})

async function saveRequirementStatus(requirementId: string) {
  if (!scout.value || !authStore.user) return
  
  const edited = editedRequirements.value[requirementId]
  if (!edited) return
  
  // Validate: needs_correction requires a message
  if (edited.status === 'needs_correction' && !edited.message.trim()) {
    alert('A message to the scout is required when status is "needs correction"')
    return
  }
  
  try {
    const updates: Partial<Requirement> = {
      status: edited.status as 'not_submitted' | 'submitted' | 'under_review' | 'needs_correction' | 'complete',
    }
    
    // Only include message if status is needs_correction and message has a value
    if (edited.status === 'needs_correction' && edited.message) {
      updates.message = edited.message
    }
    
    // Only include notes if they have a value
    if (edited.notes) {
      updates.notes = edited.notes
    }
    
    await saveRequirement(
      scout.value.id,
      requirementId,
      updates,
      authStore.user.uid
    )
    
    // Update local state
    const req = requirements.value.find(r => r.id === requirementId)
    if (req) {
      req.status = edited.status as typeof req.status
      req.message = edited.message || undefined
      req.notes = edited.notes || undefined
    }
  } catch (error) {
    alert('Failed to save requirement: ' + (error instanceof Error ? error.message : 'Unknown error'))
  }
}

function startStageTransition() {
  if (!nextStage.value) return
  
  pendingStage.value = nextStage.value
  selectedStageDate.value = new Date().toISOString().split('T')[0] // Today's date
  showDateDialog.value = true
}

async function confirmStageTransition() {
  if (!scout.value || !pendingStage.value) return
  
  try {
    await changeStage(scout.value.id, pendingStage.value, selectedStageDate.value)
    
    // Update local state
    scout.value.stage = pendingStage.value as typeof scout.value.stage
    
    showDateDialog.value = false
    pendingStage.value = ''
    selectedStageDate.value = ''
  } catch (error) {
    alert('Failed to change stage: ' + (error instanceof Error ? error.message : 'Unknown error'))
  }
}

function cancelStageTransition() {
  showDateDialog.value = false
  pendingStage.value = ''
  selectedStageDate.value = ''
}

async function generateLink() {
  if (!scout.value || !authStore.user) return
  
  isGeneratingLink.value = true
  
  try {
    const functions = getFunctions()
    const issueLink = httpsCallable(functions, 'issueLink')
    
    const result = await issueLink({
      type: 'scout',
      targetId: scout.value.id,
    })
    
    const token = (result.data as { token: string }).token
    const host = window.location.origin
    generatedUrl.value = `${host}/s/${token}`
    showGeneratedUrl.value = true
    
    // Reload scout to get updated scoutTokenHash
    const updatedScout = await getScout(scout.value.id)
    scout.value = updatedScout
  } catch (error) {
    alert('Failed to generate link: ' + (error instanceof Error ? error.message : 'Unknown error'))
  } finally {
    isGeneratingLink.value = false
  }
}

async function revokeLink() {
  if (!scout.value || !authStore.user) return
  
  if (!confirm('Are you sure you want to revoke this link? The scout will no longer be able to access their status page.')) {
    return
  }
  
  isRevokingLink.value = true
  
  try {
    const functions = getFunctions()
    const revokeLinkFn = httpsCallable(functions, 'revokeLink')
    
    await revokeLinkFn({
      type: 'scout',
      targetId: scout.value.id,
    })
    
    // Reload scout to get updated scoutTokenHash
    const updatedScout = await getScout(scout.value.id)
    scout.value = updatedScout
    
    // Clear generated URL
    generatedUrl.value = ''
    showGeneratedUrl.value = false
  } catch (error) {
    alert('Failed to revoke link: ' + (error instanceof Error ? error.message : 'Unknown error'))
  } finally {
    isRevokingLink.value = false
  }
}

async function copyToClipboard() {
  try {
    await navigator.clipboard.writeText(generatedUrl.value)
    alert('Link copied to clipboard!')
  } catch {
    alert('Failed to copy link')
  }
}

async function handleLinkUpdated() {
  // Reload scout to get updated token hash
  const updatedScout = await getScout(scout.value!.id)
  scout.value = updatedScout
}

async function handleOutcomeUpdated() {
  // Reload scout to get updated stage
  const updatedScout = await getScout(scout.value!.id)
  scout.value = updatedScout
  
  // Reload requirements
  await loadRequirements(scout.value!.id)
}
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6 text-brand-600">Scout Detail</h1>
    
    <div v-if="isLoading" class="text-gray-600">Loading...</div>
    <div v-else-if="errorMessage" class="text-red-600">{{ errorMessage }}</div>
    <div v-else-if="scout">
      <!-- Scout Profile -->
      <div class="bg-white rounded-card shadow p-6 mb-6">
        <h2 class="text-2xl font-semibold mb-4">{{ scout.firstName }} {{ scout.lastName }}</h2>
        
        <div class="space-y-2">
          <p><strong>Unit:</strong> {{ scout.unitId }}</p>
          <p><strong>Stage:</strong> {{ STAGE_LABELS[scout.stage] }}</p>
          <p><strong>Eagle Deadline:</strong> {{ scout.eagleDeadline }}</p>
          <p v-if="scout.email"><strong>Email:</strong> {{ scout.email }}</p>
          <p v-if="scout.parentName"><strong>Parent:</strong> {{ scout.parentName }}</p>
          <p v-if="scout.parentEmail"><strong>Parent Email:</strong> {{ scout.parentEmail }}</p>
        </div>
        
        <!-- Eagle Scout Status -->
        <div v-if="isEagleScout" class="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div class="flex items-center gap-2">
            <span class="text-2xl">🦅</span>
            <div>
              <h4 class="text-lg font-semibold text-green-800">Eagle Scout Rank Earned!</h4>
              <p class="text-green-700">
                BOR passed on <strong>{{ eagleEarnedDate }}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Stage Transition Panel -->
      <div v-if="nextStage" class="bg-white rounded-card shadow p-6 mb-6">
        <h3 class="text-xl font-semibold mb-4">Stage Progress</h3>
        <div class="space-y-3">
          <p class="text-gray-700">
            Current stage: <strong>{{ scout.stage.replace('_', ' ') }}</strong>
          </p>
          <button
            @click="startStageTransition"
            :disabled="nextStage === 'submitted_to_council' && !isReady"
            :title="nextStage === 'submitted_to_council' && !isReady ? 'All requirements must be complete before submitting to council' : ''"
            class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Move to {{ nextStage.replace('_', ' ') }}
          </button>
          <p v-if="nextStage === 'submitted_to_council' && !isReady" class="text-sm text-yellow-700">
            ⚠️ All requirements must be complete before submitting to council
          </p>
        </div>
      </div>
      
      <!-- Status Link Panel -->
      <div class="bg-white rounded-card shadow p-6 mb-6">
        <h3 class="text-xl font-semibold mb-4">Status Link</h3>
        <div class="space-y-4">
          <p class="text-gray-700">
            Status: <strong>{{ scout.scoutTokenHash ? 'Link active' : 'No active link' }}</strong>
          </p>
          
          <div v-if="showGeneratedUrl" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p class="text-sm text-yellow-800 mb-2 font-medium">⚠️ This link will not be shown again. Copy it now.</p>
            <div class="flex gap-2">
              <input 
                type="text" 
                :value="generatedUrl" 
                readonly 
                class="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm font-mono"
              />
              <button 
                @click="copyToClipboard"
                class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
              >
                Copy
              </button>
            </div>
          </div>
          
          <div class="flex gap-3">
            <button
              @click="generateLink"
              :disabled="isGeneratingLink"
              class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {{ isGeneratingLink ? 'Generating...' : 'Generate link' }}
            </button>
            <button
              v-if="scout.scoutTokenHash"
              @click="revokeLink"
              :disabled="isRevokingLink"
              class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {{ isRevokingLink ? 'Revoking...' : 'Revoke link' }}
            </button>
          </div>
          
          <p class="text-sm text-gray-600">
            Generating a new link disables the old one. The scout can use this link to view their status without signing in.
          </p>
        </div>
      </div>
      
      <!-- BOR Link Panel -->
      <BorLinkPanel :scout="scout" @link-updated="handleLinkUpdated" />
      
      <!-- BOR Data Panel -->
      <BorDataPanel :scout-id="scout.id" :current-stage="scout.stage" @outcome-updated="handleOutcomeUpdated" />
      
      <!-- Progress Bar -->
      <div class="bg-white rounded-card shadow p-6 mb-6">
        <h3 class="text-xl font-semibold mb-4">Progress</h3>
        <div class="mb-2">
          <div class="flex justify-between text-sm text-gray-600 mb-1">
            <span>{{ progressSummary.completed }} of {{ progressSummary.total }} requirements complete</span>
            <span>{{ progressSummary.percent }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-4">
            <div 
              class="bg-brand-600 h-4 rounded-full transition-all"
              :style="{ width: progressSummary.percent + '%' }"
            ></div>
          </div>
        </div>
      </div>
      
      <!-- Attention Banner -->
      <div v-if="attentionItems.length > 0" class="bg-yellow-50 border border-yellow-200 rounded-card p-4 mb-6">
        <h3 class="text-lg font-semibold text-yellow-800 mb-2">Needs Attention</h3>
        <p class="text-sm text-yellow-700 mb-2">The following requirements need correction:</p>
        <ul class="list-disc list-inside text-yellow-700 space-y-1">
          <li v-for="item in attentionItems" :key="item.id">
            {{ REQUIREMENT_LABELS[item.key] }}
            <span v-if="item.message" class="text-xs text-yellow-600"> — {{ item.message }}</span>
          </li>
        </ul>
      </div>
      
      <!-- Requirements Checklist -->
      <div class="bg-white rounded-card shadow p-6">
        <h3 class="text-xl font-semibold mb-4">Requirements</h3>
        
        <div class="space-y-6">
          <div v-for="req in requirements" :key="req.id" class="border-b border-gray-200 pb-6 last:border-b-0 last:pb-0">
            <h4 class="text-lg font-medium mb-3">{{ REQUIREMENT_LABELS[req.key] }}</h4>
            
            <div class="space-y-3">
              <!-- Status Dropdown -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select 
                  v-model="editedRequirements[req.id].status"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
                >
                  <option v-for="status in REQUIREMENT_STATUSES" :key="status" :value="status">
                    {{ status.replace('_', ' ') }}
                  </option>
                </select>
              </div>
              
              <!-- Message to Scout (shown only when status is needs_correction) -->
              <div v-if="editedRequirements[req.id].status === 'needs_correction'">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Message to Scout <span class="text-red-600">*</span>
                </label>
                <textarea 
                  v-model="editedRequirements[req.id].message"
                  rows="3"
                  placeholder="Explain what needs to be corrected..."
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
                  required
                ></textarea>
              </div>
              
              <!-- Coach Notes (private) -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Coach Notes (private)</label>
                <textarea 
                  v-model="editedRequirements[req.id].notes"
                  rows="2"
                  placeholder="Private notes for this requirement..."
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
                ></textarea>
              </div>
              
              <!-- Save Button -->
              <button 
                @click="saveRequirementStatus(req.id)"
                class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <RouterLink to="/app/scouts" class="inline-block mt-6 text-brand-600 hover:underline">
        ← Back to scouts
      </RouterLink>
    </div>
    
    <!-- Date Dialog -->
    <div v-if="showDateDialog" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-card shadow-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-xl font-semibold mb-4">Confirm Stage Transition</h3>
        <p class="text-gray-700 mb-4">
          Moving to stage: <strong>{{ pendingStage.replace('_', ' ') }}</strong>
        </p>
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Stage Date
          </label>
          <input
            v-model="selectedStageDate"
            type="date"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
          />
        </div>
        <div class="flex gap-3">
          <button
            @click="confirmStageTransition"
            class="flex-1 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
          >
            Confirm
          </button>
          <button
            @click="cancelStageTransition"
            class="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>