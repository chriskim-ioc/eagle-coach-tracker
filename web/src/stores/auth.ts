// Auth store: manages user authentication state and coach record.
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from 'firebase/auth'
import type { Coach } from '@shared/types'
import { watchAuthState, fetchCoach, signInWithGoogle, signOutUser } from '../lib/api/auth'
import { initializeFirebase } from '../lib/firebase'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const coach = ref<Coach | null>(null)
  const isLoading = ref(true)

  function initializeAuth() {
    // Initialize Firebase before subscribing to auth state
    initializeFirebase()

    // Clear the loading flag after 3 seconds even if auth never resolves,
    // so the page cannot hang on "Loading..." forever.
    const timeout = setTimeout(() => {
      isLoading.value = false
    }, 3000)

    watchAuthState((currentUser) => {
      clearTimeout(timeout)
      user.value = currentUser

      if (currentUser) {
        fetchCoach(currentUser.uid)
          .then((coachRecord) => {
            coach.value = coachRecord
          })
          .catch(() => {
            coach.value = null
          })
          .finally(() => {
            isLoading.value = false
          })
      } else {
        coach.value = null
        isLoading.value = false
      }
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