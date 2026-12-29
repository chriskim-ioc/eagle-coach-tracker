// Coach dashboard: shows table of scouts with sorting, filters, and urgency badges.
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useScouts } from '@/composables/useScouts'
import { useAuthStore } from '@/stores/auth'
import { useUnits } from '@/composables/useUnits'
import { progress, urgency, daysUntilDeadline } from '@shared/logic'
import type { Urgency } from '@shared/types'
import { STAGES } from '@shared/constants'

const { scouts, isLoading, errorMessage, loadScouts } = useScouts()
const { units, loadUnits } = useUnits()
const authStore = useAuthStore()
const router = useRouter()

const filterUnit = ref<string>('')
const filterStage = ref<string>('')
const hideDone = ref(true)

const dashboardScouts = computed(() => {
  let filtered = [...scouts.value]
  
  // Apply filters
  if (filterUnit.value) {
    filtered = filtered.filter(s => s.unitId === filterUnit.value)
  }
  
  if (filterStage.value) {
    filtered = filtered.filter(s => s.stage === filterStage.value)
  }
  
  if (hideDone.value) {
    filtered = filtered.filter(s => s.stage !== 'done')
  }
  
  // Calculate urgency, days until deadline, and progress for each scout
  const today = new Date().toISOString().split('T')[0]
  const withUrgency = filtered.map(s => {
    const requirementList = Object.values(s.requirements ?? {})
    return {
      ...s,
      daysUntilDeadline: daysUntilDeadline(s.eagleDeadline, today),
      urgency: urgency(s.eagleDeadline, today),
      progressPercent: progress(requirementList).percent,
      outstandingCount: requirementList.filter(r => r.status !== 'complete').length,
    }
  })
  
  // Sort: red first, then yellow, then green; within color, soonest deadline first
  const urgencyOrder: Record<Urgency, number> = { red: 0, yellow: 1, green: 2 }
  
  return withUrgency.sort((a, b) => {
    const urgencyCompare = urgencyOrder[a.urgency] - urgencyOrder[b.urgency]
    if (urgencyCompare !== 0) return urgencyCompare
    return a.daysUntilDeadline - b.daysUntilDeadline
  })
})

onMounted(async () => {
  if (!authStore.user) return
  
  try {
    await Promise.all([
      loadScouts(),
      loadUnits(),
    ])
  } catch (error) {
    console.error('Failed to load dashboard data:', error)
  }
})

function getUnitName(unitId: string): string {
  const unit = units.value.find(u => u.id === unitId)
  return unit ? `Troop ${unit.troopNumber}` : unitId
}

async function handleSignOut() {
  await authStore.signOut()
  router.push({ name: 'home' })
}
</script>

<template>
  <div class="max-w-7xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-2 text-brand-600">Coach Dashboard</h1>
    <p class="text-gray-700 mb-6">Welcome, {{ authStore.coach?.name }}</p>
    
    <!-- Filters -->
    <div class="bg-white rounded-card shadow p-4 mb-6">
      <div class="grid gap-4 md:grid-cols-3">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Filter by Unit</label>
          <select v-model="filterUnit" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600">
            <option value="">All Units</option>
            <option v-for="unit in units" :key="unit.id" :value="unit.id">
              Troop {{ unit.troopNumber }}
            </option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Filter by Stage</label>
          <select v-model="filterStage" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600">
            <option value="">All Stages</option>
            <option v-for="stage in STAGES" :key="stage" :value="stage">
              {{ stage.replace('_', ' ') }}
            </option>
          </select>
        </div>
        
        <div class="flex items-end">
          <label class="flex items-center">
            <input type="checkbox" v-model="hideDone" class="mr-2" />
            <span class="text-sm font-medium text-gray-700">Hide completed scouts</span>
          </label>
        </div>
      </div>
    </div>
    
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-8">
      <p class="text-gray-600">Loading scouts...</p>
    </div>
    
    <!-- Error State -->
    <div v-else-if="errorMessage" class="bg-red-50 border border-red-200 rounded-card p-4 mb-6">
      <p class="text-red-800">{{ errorMessage }}</p>
    </div>
    
    <!-- Dashboard Table -->
    <div v-else class="bg-white rounded-card shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stage</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Outstanding</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days Until Deadline</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Urgency</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="scout in dashboardScouts" :key="scout.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap">
              <RouterLink :to="{ name: 'scout-detail', params: { id: scout.id } }" class="text-brand-600 hover:underline">
                {{ scout.firstName }} {{ scout.lastName }}
              </RouterLink>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ getUnitName(scout.unitId) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ scout.stage.replace('_', ' ') }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ scout.progressPercent }}%
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ scout.outstandingCount }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ scout.daysUntilDeadline }} days
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span 
                :class="{
                  'bg-green-100 text-green-800': scout.urgency === 'green',
                  'bg-yellow-100 text-yellow-800': scout.urgency === 'yellow',
                  'bg-red-100 text-red-800': scout.urgency === 'red'
                }"
                class="px-2 py-1 text-xs font-medium rounded-full"
              >
                {{ scout.urgency }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      
      <!-- Empty State -->
      <div v-if="dashboardScouts.length === 0" class="text-center py-8">
        <p class="text-gray-600">No scouts found matching your filters.</p>
      </div>
    </div>
    
    <!-- Sign Out -->
    <button 
      @click="handleSignOut"
      class="mt-8 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
    >
      Sign Out
    </button>
  </div>
</template>