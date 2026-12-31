// Scout status page: public view of scout progress (no sign-in required).
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getFunctions, httpsCallable } from 'firebase/functions'
import PublicShell from '@/components/layout/PublicShell.vue'

interface ScoutStatus {
  firstName: string
  lastInitial: string
  stage: string
  stageDates: Record<string, string>
  requirements: Array<{
    key: string
    label: string
    status: string
    message: string | null
  }>
  progress: {
    completed: number
    total: number
    percent: number
  }
}

const route = useRoute()
const status = ref<ScoutStatus | null>(null)
const errorMessage = ref('')
const isLoading = ref(true)

const needsAttention = ref<Array<{ label: string; message: string }>>([])

onMounted(async () => {
  const token = route.params.token as string
  
  try {
    const functions = getFunctions()
    const getScoutStatusFn = httpsCallable(functions, 'getScoutStatus')
    
    const result = await getScoutStatusFn({ token })
    const data = result.data as { scout?: ScoutStatus; error?: string }
    
    if (data.error) {
      errorMessage.value = data.error
      return
    }
    
    if (data.scout) {
      status.value = data.scout
      
      // Find items that need attention
      needsAttention.value = data.scout.requirements
        .filter(r => r.status === 'needs_correction' && r.message)
        .map(r => ({ label: r.label, message: r.message! }))
    }
  } catch {
    errorMessage.value = 'Link not valid'
  } finally {
    isLoading.value = false
  }
})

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

function getStageLabel(stage: string): string {
  return stage.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}
</script>

<template>
  <PublicShell>
    <div class="py-8 px-4">
      <div class="max-w-4xl mx-auto">
        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-12">
          <p class="text-gray-600">Loading...</p>
        </div>
        
        <!-- Error State -->
        <div v-else-if="errorMessage" class="bg-white rounded-card shadow p-8 text-center">
          <h1 class="text-2xl font-bold text-red-600 mb-4">Link Not Valid</h1>
          <p class="text-gray-700">This link is invalid or has been revoked. Please contact your Eagle coach for a new link.</p>
        </div>
        
        <!-- Status Content -->
        <div v-else-if="status" class="space-y-6">
        <!-- Header -->
        <div class="bg-white rounded-card shadow p-6">
          <h1 class="text-3xl font-bold text-brand-600 mb-2">
            {{ status.firstName }} {{ status.lastInitial }}.
          </h1>
          <p class="text-gray-600">Eagle Scout Progress Tracker</p>
        </div>
        
        <!-- Stage Timeline -->
        <div class="bg-white rounded-card shadow p-6">
          <h2 class="text-xl font-semibold mb-4">Current Stage</h2>
          <div class="bg-brand-50 border border-brand-200 rounded-lg p-4">
            <p class="text-lg font-medium text-brand-700">
              {{ getStageLabel(status.stage) }}
            </p>
          </div>
        </div>
        
        <!-- Progress -->
        <div class="bg-white rounded-card shadow p-6">
          <h2 class="text-xl font-semibold mb-4">Progress</h2>
          <div class="mb-4">
            <div class="flex justify-between text-sm text-gray-600 mb-2">
              <span>{{ status.progress.completed }} of {{ status.progress.total }} requirements complete</span>
              <span>{{ status.progress.percent }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-3">
              <div 
                class="bg-brand-600 h-3 rounded-full transition-all"
                :style="{ width: status.progress.percent + '%' }"
              ></div>
            </div>
          </div>
        </div>
        
        <!-- Needs Attention -->
        <div v-if="needsAttention.length > 0" class="bg-red-50 border border-red-200 rounded-card p-6">
          <h2 class="text-xl font-semibold text-red-800 mb-4">⚠️ Needs Attention</h2>
          <div class="space-y-3">
            <div v-for="item in needsAttention" :key="item.label" class="bg-white rounded-lg p-4">
              <p class="font-medium text-red-900 mb-2">{{ item.label }}</p>
              <p class="text-gray-700">{{ item.message }}</p>
            </div>
          </div>
        </div>
        
        <!-- Requirements Checklist -->
        <div class="bg-white rounded-card shadow p-6">
          <h2 class="text-xl font-semibold mb-4">Requirements</h2>
          <div class="space-y-3">
            <div 
              v-for="req in status.requirements" 
              :key="req.key"
              class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <span class="font-medium text-gray-900">{{ req.label }}</span>
              <span 
                :class="getStatusColor(req.status)"
                class="px-3 py-1 text-sm font-medium rounded-full"
              >
                {{ req.status.replace('_', ' ') }}
              </span>
            </div>
          </div>
        </div>
        
        <!-- Footer Note -->
        <div class="bg-blue-50 border border-blue-200 rounded-card p-4">
          <p class="text-sm text-blue-800">
            To submit documents, send them to your Eagle coach.
          </p>
        </div>
      </div>
      </div>
    </div>
  </PublicShell>
</template>