// Scout detail view: shows scout profile and project info (read-only for now).
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { doc, getDoc } from 'firebase/firestore'
import { initializeFirebase } from '@/lib/firebase'
import type { Scout } from '@shared/types'

const route = useRoute()
const scout = ref<Scout | null>(null)
const isLoading = ref(true)
const errorMessage = ref<string | null>(null)

onMounted(async () => {
  const scoutId = route.params.id as string
  
  try {
    const { firestore } = initializeFirebase()
    const scoutRef = doc(firestore, 'scouts', scoutId)
    const snapshot = await getDoc(scoutRef)
    
    if (snapshot.exists()) {
      scout.value = snapshot.data() as Scout
    } else {
      errorMessage.value = 'Scout not found'
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to load scout'
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-3xl font-bold mb-6 text-brand-600">Scout Detail</h1>
    
    <div v-if="isLoading" class="text-gray-600">Loading...</div>
    <div v-else-if="errorMessage" class="text-red-600">{{ errorMessage }}</div>
    <div v-else-if="scout" class="bg-white rounded-card shadow p-6">
      <h2 class="text-2xl font-semibold mb-4">{{ scout.name }}</h2>
      
      <div class="space-y-2">
        <p><strong>Unit:</strong> {{ scout.unitId }}</p>
        <p><strong>Stage:</strong> {{ scout.stage }}</p>
        <p><strong>Eagle Deadline:</strong> {{ scout.eagleDeadline }}</p>
        <p v-if="scout.email"><strong>Email:</strong> {{ scout.email }}</p>
        <p v-if="scout.parentName"><strong>Parent:</strong> {{ scout.parentName }}</p>
        <p v-if="scout.parentEmail"><strong>Parent Email:</strong> {{ scout.parentEmail }}</p>
      </div>
      
      <RouterLink to="/app/scouts" class="inline-block mt-6 text-brand-600 hover:underline">
        ← Back to scouts
      </RouterLink>
    </div>
  </div>
</template>