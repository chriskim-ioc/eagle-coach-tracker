// Scouts composable: loads scouts and exposes reactive state.
import { ref } from 'vue'
import type { Scout, Requirement } from '@shared/types'
import { listScouts, getRequirements, updateRequirement, addActivity, advanceStage } from '../lib/api/scouts'
import { useAuthStore } from '../stores/auth'

export function useScouts() {
  const scouts = ref<Scout[]>([])
  const requirements = ref<Requirement[]>([])
  const isLoading = ref(false)
  const errorMessage = ref<string | null>(null)
  const authStore = useAuthStore()

  async function loadScouts() {
    if (!authStore.user) return
    
    isLoading.value = true
    errorMessage.value = null
    
    try {
      scouts.value = await listScouts(authStore.user.uid)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Failed to load scouts'
    } finally {
      isLoading.value = false
    }
  }

  async function loadRequirements(scoutId: string) {
    if (!authStore.user) return
    
    isLoading.value = true
    errorMessage.value = null
    
    try {
      requirements.value = await getRequirements(scoutId)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Failed to load requirements'
    } finally {
      isLoading.value = false
    }
  }

  async function saveRequirement(scoutId: string, requirementId: string, updates: Partial<Requirement>, coachId: string) {
    if (!authStore.user) return
    
    isLoading.value = true
    errorMessage.value = null
    
    try {
      // Get the old status before updating
      const oldRequirement = requirements.value.find(r => r.id === requirementId)
      const oldStatus = oldRequirement?.status ?? 'not_submitted'
      
      await updateRequirement(scoutId, requirementId, updates, coachId)
      await addActivity(scoutId, requirementId, oldStatus, updates.status as string, coachId)
      await loadRequirements(scoutId)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Failed to save requirement'
      throw error
    } finally {
      isLoading.value = false
    }
  }

  async function changeStage(scoutId: string, newStage: string, stageDate: string) {
    if (!authStore.user) return
    
    isLoading.value = true
    errorMessage.value = null
    
    try {
      await advanceStage(scoutId, newStage, stageDate, authStore.user.uid)
      await loadScouts()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Failed to change stage'
      throw error
    } finally {
      isLoading.value = false
    }
  }

  return {
    scouts,
    requirements,
    isLoading,
    errorMessage,
    loadScouts,
    loadRequirements,
    saveRequirement,
    changeStage,
  }
}