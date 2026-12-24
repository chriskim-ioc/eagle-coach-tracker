// Auth store: manages user authentication state.
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { initializeFirebase } from '../lib/firebase'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoading = ref(true)

  function initializeAuth() {
    const { auth } = initializeFirebase()
    
    onAuthStateChanged(auth, (user) => {
      user.value = user
      isLoading.value = false
    })
  }

  return {
    user,
    isLoading,
    initializeAuth,
  }
})