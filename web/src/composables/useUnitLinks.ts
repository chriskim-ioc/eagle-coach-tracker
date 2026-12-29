// Unit links composable: manages generating and revoking unit access tokens.
import { ref } from 'vue'
import { issueUnitLink, revokeUnitLink } from '../lib/api/public'
import { useAuthStore } from '../stores/auth'

export function useUnitLinks() {
  const generatedUrl = ref('')
  const showGeneratedUrl = ref(false)
  const isGeneratingLink = ref(false)
  const isRevokingLink = ref(false)
  const authStore = useAuthStore()

  async function generateLink(unitId: string) {
    if (!authStore.user) return
    
    isGeneratingLink.value = true
    
    try {
      const { token } = await issueUnitLink(unitId)
      const host = window.location.origin
      generatedUrl.value = `${host}/u/${token}`
      showGeneratedUrl.value = true
    } catch (error) {
      alert('Failed to generate link: ' + (error instanceof Error ? error.message : 'Unknown error'))
    } finally {
      isGeneratingLink.value = false
    }
  }

  async function revokeLink(unitId: string) {
    if (!authStore.user) return
    
    if (!confirm('Are you sure you want to revoke this link? The unit leader will no longer be able to access the status page.')) {
      return
    }
    
    isRevokingLink.value = true
    
    try {
      await revokeUnitLink(unitId)
      generatedUrl.value = ''
      showGeneratedUrl.value = false
    } catch (error) {
      alert('Failed to revoke link: ' + (error instanceof Error ? error.message : 'Unknown error'))
    } finally {
      isRevokingLink.value = false
    }
  }

  return {
    generatedUrl,
    showGeneratedUrl,
    isGeneratingLink,
    isRevokingLink,
    generateLink,
    revokeLink,
  }
}