// Unit status page: public view of unit scouts' progress (no sign-in required).
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getUnitStatus } from '@/lib/api/public'
import PublicShell from '@/components/layout/PublicShell.vue'

interface UnitScout {
  firstName: string
  lastInitial: string
  stage: string
  progress: {
    percent: number
    outstandingCount: number
  }
  needsCorrection: boolean
}

interface UnitStatus {
  unit: {
    troopNumber: string
    scouts: UnitScout[]
  }
}

const route = useRoute()
const status = ref<UnitStatus | null>(null)
const errorMessage = ref('')
const isLoading = ref(true)

onMounted(async () => {
  const token = route.params.token as string
  
  try {
    const result = await getUnitStatus(token)
    
    if ('error' in result) {
      errorMessage.value = result.error
      return
    }
    
    status.value = result
  } catch {
    errorMessage.value = 'Link not valid'
  } finally {
    isLoading.value = false
  }
})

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
            Troop {{ status.unit.troopNumber }}
          </h1>
          <p class="text-gray-600">Eagle Scout Candidates</p>
        </div>
        
        <!-- Scout List -->
        <div v-if="status.unit.scouts.length === 0" class="bg-white rounded-card shadow p-6 text-center">
          <p class="text-gray-600">No scouts currently being tracked.</p>
        </div>
        
        <div v-else class="space-y-4">
          <div v-for="scout in status.unit.scouts" :key="scout.firstName + scout.lastInitial" class="bg-white rounded-card shadow p-6">
            <div class="flex justify-between items-start mb-4">
              <div>
                <h2 class="text-xl font-semibold text-gray-900">
                  {{ scout.firstName }} {{ scout.lastInitial }}.
                </h2>
                <p class="text-sm text-gray-600 mt-1">
                  {{ getStageLabel(scout.stage) }}
                </p>
              </div>
              <div v-if="scout.needsCorrection" class="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                Needs Attention
              </div>
            </div>
            
            <!-- Progress Bar -->
            <div class="mb-4">
              <div class="flex justify-between text-sm text-gray-600 mb-2">
                <span>{{ scout.progress.outstandingCount }} requirements outstanding</span>
                <span>{{ scout.progress.percent }}%</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div 
                  class="bg-brand-600 h-3 rounded-full transition-all"
                  :style="{ width: scout.progress.percent + '%' }"
                ></div>
              </div>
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