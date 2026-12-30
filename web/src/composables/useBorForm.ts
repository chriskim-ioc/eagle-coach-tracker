// Composable for BOR form logic and state management.
import { ref, computed } from 'vue'
import { getBorForm, submitBor } from '../lib/api/public'
import type { BorData, BorAttendee } from '../lib/api/public'

export function useBorForm(token: string) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const scoutInfo = ref<{ firstName: string; lastInitial: string; stage: string } | null>(null)
  const borData = ref<BorData | null>(null)
  const submitSuccess = ref(false)
  const submitError = ref<string | null>(null)
  
  /** Check if scout is ready for BOR (council_approved or bor_scheduled stage). */
  const isScoutReady = computed(() => {
    if (!scoutInfo.value) return false
    return scoutInfo.value.stage === 'council_approved' || scoutInfo.value.stage === 'bor_scheduled'
  })

  // Form fields
  const date = ref('')
  const time = ref('')
  const location = ref('')
  const attendees = ref<BorAttendee[]>([])
  const outcome = ref<'pending' | 'passed' | 'not_passed'>('pending')

  // Validation errors
  const fieldErrors = ref<Record<string, string>>({})

  /** Load BOR form data from Cloud Function. */
  async function loadForm() {
    loading.value = true
    error.value = null
    
    console.log('Loading BOR form with token:', token)
    
    try {
      const response = await getBorForm(token)
      console.log('getBorForm response:', response)
      
      if ('error' in response) {
        console.log('Response has error:', response.error)
        error.value = response.error
        return
      }
      
      console.log('Response is valid, scout info:', response.scout)
      scoutInfo.value = response.scout
      
      // If BOR data exists, pre-fill form
      if (response.bor) {
        borData.value = response.bor
        date.value = response.bor.date
        time.value = response.bor.time
        location.value = response.bor.location
        attendees.value = response.bor.attendees
        outcome.value = response.bor.outcome
      }
    } catch (err) {
      error.value = 'Failed to load form. Please try again.'
      console.error('Error loading BOR form:', err)
    } finally {
      loading.value = false
    }
  }

  /** Add a new attendee to the list. */
  function addAttendee() {
    attendees.value.push({ name: '', email: '' })
  }

  /** Remove an attendee from the list. */
  function removeAttendee(index: number) {
    attendees.value.splice(index, 1)
  }

  /** Validate form fields. */
  function validateForm(): boolean {
    fieldErrors.value = {}
    
    // Validate date
    if (!date.value) {
      fieldErrors.value.date = 'Date is required'
    } else {
      const today = new Date().toISOString().split('T')[0]
      if (date.value < today) {
        fieldErrors.value.date = 'Date must be today or later'
      }
    }
    
    // Validate time
    if (!time.value) {
      fieldErrors.value.time = 'Time is required'
    }
    
    // Validate location
    if (!location.value) {
      fieldErrors.value.location = 'Location is required'
    } else if (location.value.length > 200) {
      fieldErrors.value.location = 'Location must be 200 characters or less'
    }
    
    // Validate attendees
    if (attendees.value.length === 0) {
      fieldErrors.value.attendees = 'At least one attendee is required'
    } else if (attendees.value.length > 12) {
      fieldErrors.value.attendees = 'Maximum 12 attendees allowed'
    } else {
      attendees.value.forEach((attendee, index) => {
        if (!attendee.name.trim()) {
          fieldErrors.value[`attendee_${index}_name`] = 'Name is required'
        } else if (attendee.name.length > 100) {
          fieldErrors.value[`attendee_${index}_name`] = 'Name must be 100 characters or less'
        }
        
        if (!attendee.email.trim()) {
          fieldErrors.value[`attendee_${index}_email`] = 'Email is required'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendee.email)) {
          fieldErrors.value[`attendee_${index}_email`] = 'Email is invalid'
        }
      })
    }
    
    return Object.keys(fieldErrors.value).length === 0
  }

  /** Submit BOR form. */
  async function submitForm() {
    if (!validateForm()) {
      return
    }
    
    loading.value = true
    submitError.value = null
    
    try {
      const borDataToSubmit: BorData = {
        date: date.value,
        time: time.value,
        location: location.value,
        attendees: attendees.value,
        outcome: outcome.value,
      }
      
      const response = await submitBor(token, borDataToSubmit)
      
      if ('error' in response) {
        submitError.value = response.error
      } else if (response.success) {
        submitSuccess.value = true
        // Reload form to show saved values
        await loadForm()
      }
    } catch (err) {
      submitError.value = 'Failed to submit BOR. Please try again.'
      console.error('Error submitting BOR:', err)
    } finally {
      loading.value = false
    }
  }

  /** Reset form to empty state. */
  function resetForm() {
    date.value = ''
    time.value = ''
    location.value = ''
    attendees.value = []
    outcome.value = 'pending'
    fieldErrors.value = {}
    submitSuccess.value = false
    submitError.value = null
  }

  return {
    loading,
    error,
    scoutInfo,
    borData,
    submitSuccess,
    submitError,
    date,
    time,
    location,
    attendees,
    outcome,
    fieldErrors,
    loadForm,
    addAttendee,
    removeAttendee,
    validateForm,
    submitForm,
    resetForm,
    isScoutReady,
  }
}