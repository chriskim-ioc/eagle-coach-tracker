// Units composable: loads units and exposes reactive state.
import { ref } from 'vue'
import type { Unit } from '@shared/types'
import { listUnits } from '../lib/api/units'
import { useAuthStore } from '../stores/auth'

export function useUnits() {
  const units = ref<Unit[]>([])
  const isLoading = ref(false)
  const errorMessage = ref<string | null>(null)
  const authStore = useAuthStore()

  async function loadUnits() {
    if (!authStore.user) return
    
    isLoading.value = true
    errorMessage.value = null
    
    try {
      units.value = await listUnits(authStore.user.uid)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Failed to load units'
    } finally {
      isLoading.value = false
    }
  }

  return {
    units,
    isLoading,
    errorMessage,
    loadUnits,
  }
}