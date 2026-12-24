// Scouts composable: loads scouts and exposes reactive state.
import { ref } from 'vue'
import type { Scout } from '@shared/types'
import { listScouts } from '../lib/api/scouts'
import { useAuthStore } from '../stores/auth'

export function useScouts() {
  const scouts = ref<Scout[]>([])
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

  return {
    scouts,
    isLoading,
    errorMessage,
    loadScouts,
  }
}