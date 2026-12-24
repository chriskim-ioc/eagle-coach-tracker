// Router navigation guards for requiring coach authentication.
import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

/** Guards routes that require coach authentication. Waits for auth state to load. */
export async function requireCoachGuard(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
): Promise<void> {
  const authStore = useAuthStore()
  
  // Wait for auth state to finish loading
  if (authStore.isLoading) {
    await new Promise<void>((resolve) => {
      const checkLoaded = setInterval(() => {
        if (!authStore.isLoading) {
          clearInterval(checkLoaded)
          resolve()
        }
      }, 50)
    })
  }
  
  // Redirect to home if not signed in
  if (!authStore.user) {
    next({ name: 'home' })
    return
  }
  
  // Redirect to not-authorized if no coach record
  if (!authStore.coach) {
    next({ name: 'not-authorized' })
    return
  }
  
  next()
}