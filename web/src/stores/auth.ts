// Auth store: manages user authentication state and coach record.
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from 'firebase/auth'
import type { Coach } from '@shared/types'
import { watchAuthState, fetchCoach, signInWithGoogle, signOutUser } from '../lib/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const coach = ref<Coach | null>(null)
  const isLoading = ref(true)

  function initializeAuth() {
    watchAuthState(async (user) => {
      user.value = user
      
      if (user) {
        coach.value = await fetchCoach(user.uid)
      } else {
        coach.value = null
      }
      
      isLoading.value = false
    })
  }

  async function signIn() {
    await signInWithGoogle()
  }

  async function signOut() {
    await signOutUser()
  }

  return {
    user,
    coach,
    isLoading,
    initializeAuth,
    signIn,
    signOut,
  }
})