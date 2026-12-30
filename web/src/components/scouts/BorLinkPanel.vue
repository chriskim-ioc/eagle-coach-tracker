// BOR link management panel: generate, revoke, and regenerate BOR access links.
<script setup lang="ts">
import { ref } from 'vue'
import { getFunctions, httpsCallable } from 'firebase/functions'
import type { Scout } from '@shared/types'

const props = defineProps<{
  scout: Scout
}>()

const emit = defineEmits<{
  linkUpdated: []
}>()

const generatedUrl = ref('')
const showGeneratedUrl = ref(false)
const isGeneratingLink = ref(false)
const isRevokingLink = ref(false)

async function generateLink() {
  if (!props.scout) return
  
  isGeneratingLink.value = true
  
  try {
    const functions = getFunctions()
    const issueLink = httpsCallable(functions, 'issueLink')
    
    const result = await issueLink({
      type: 'bor',
      targetId: props.scout.id,
    })
    
    const token = (result.data as { token: string }).token
    const host = window.location.origin
    generatedUrl.value = `${host}/b/${token}`
    showGeneratedUrl.value = true
    
    emit('linkUpdated')
  } catch (error) {
    alert('Failed to generate link: ' + (error instanceof Error ? error.message : 'Unknown error'))
  } finally {
    isGeneratingLink.value = false
  }
}

async function revokeLink() {
  if (!props.scout) return
  
  if (!confirm('Are you sure you want to revoke this BOR link? The advancement chair will no longer be able to access the BOR form.')) {
    return
  }
  
  isRevokingLink.value = true
  
  try {
    const functions = getFunctions()
    const revokeLinkFn = httpsCallable(functions, 'revokeLink')
    
    await revokeLinkFn({
      type: 'bor',
      targetId: props.scout.id,
    })
    
    // Clear generated URL
    generatedUrl.value = ''
    showGeneratedUrl.value = false
    
    emit('linkUpdated')
  } catch (error) {
    alert('Failed to revoke link: ' + (error instanceof Error ? error.message : 'Unknown error'))
  } finally {
    isRevokingLink.value = false
  }
}

async function copyToClipboard() {
  try {
    await navigator.clipboard.writeText(generatedUrl.value)
    alert('Link copied to clipboard!')
  } catch {
    alert('Failed to copy link')
  }
}
</script>

<template>
  <div class="bg-white rounded-card shadow p-6 mb-6">
    <h3 class="text-xl font-semibold mb-4">BOR Link</h3>
    <div class="space-y-4">
      <p class="text-gray-700">
        Status: <strong>{{ props.scout.borTokenHash ? 'Link active' : 'No active link' }}</strong>
      </p>
      
      <div v-if="showGeneratedUrl" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p class="text-sm text-yellow-800 mb-2 font-medium">⚠️ This link will not be shown again. Copy it now.</p>
        <div class="flex gap-2">
          <input 
            type="text" 
            :value="generatedUrl" 
            readonly 
            class="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm font-mono"
          />
          <button 
            @click="copyToClipboard"
            class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
          >
            Copy
          </button>
        </div>
      </div>
      
      <div class="flex gap-3">
        <button
          @click="generateLink"
          :disabled="isGeneratingLink"
          class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {{ isGeneratingLink ? 'Generating...' : 'Generate link' }}
        </button>
        <button
          v-if="props.scout.borTokenHash"
          @click="revokeLink"
          :disabled="isRevokingLink"
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {{ isRevokingLink ? 'Revoking...' : 'Revoke link' }}
        </button>
      </div>
      
      <p class="text-sm text-gray-600">
        Generating a new link disables the old one. The advancement chair can use this link to enter BOR details without signing in.
      </p>
    </div>
  </div>
</template>