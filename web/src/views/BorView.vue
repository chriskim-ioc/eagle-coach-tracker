// BOR entry page for advancement chair to submit Board of Review details.
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBorForm } from '../composables/useBorForm'

const route = useRoute()
const token = route.params.token as string

const {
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
  submitForm,
  resetForm,
} = useBorForm(token)

const showSuccessMessage = ref(false)

// Check if scout is ready for BOR (council_approved or bor_scheduled stage)
const isScoutReady = computed(() => {
  // If we have scout info and no error, assume they're ready
  // The Cloud Function will validate the stage
  return scoutInfo.value !== null && !error.value
})

// Load form on mount
onMounted(() => {
  console.log('BOR page loaded with token:', token)
  loadForm()
})

// Handle submit
async function handleSubmit() {
  await submitForm()
  if (submitSuccess.value) {
    showSuccessMessage.value = true
    // Hide success message after 5 seconds
    setTimeout(() => {
      showSuccessMessage.value = false
    }, 5000)
  }
}

// Handle reset
function handleReset() {
  resetForm()
  showSuccessMessage.value = false
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="mx-auto max-w-2xl px-4">
      <!-- Header -->
      <div class="mb-8 text-center">
        <h1 class="text-3xl font-bold text-gray-900">Board of Review</h1>
        <p v-if="scoutInfo" class="mt-2 text-gray-600">
          {{ scoutInfo.firstName }} {{ scoutInfo.lastInitial }}.
        </p>
      </div>

      <!-- Loading state -->
      <div v-if="loading && !scoutInfo" class="text-center">
        <div class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
        <p class="mt-2 text-gray-600">Loading form...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="rounded-lg bg-red-50 p-6">
        <div class="flex items-center">
          <svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586l-1.293-1.293z" clip-rule="evenodd" />
          </svg>
          <span class="ml-2 text-sm font-medium text-red-800">{{ error }}</span>
        </div>
      </div>

      <!-- Not ready state -->
      <div v-else-if="!isScoutReady" class="rounded-lg bg-yellow-50 p-6">
        <div class="flex items-center">
          <svg class="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
          <span class="ml-2 text-sm font-medium text-yellow-800">
            This scout is not ready for a Board of Review yet. Please check back later.
          </span>
        </div>
      </div>

      <!-- Success message -->
      <div v-else-if="showSuccessMessage" class="mb-6 rounded-lg bg-green-50 p-6">
        <div class="flex items-center">
          <svg class="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
          </svg>
          <span class="ml-2 text-sm font-medium text-green-800">
            Board of Review details saved successfully!
          </span>
        </div>
        <p class="mt-2 text-sm text-green-700">
          The saved values are shown below. You can edit them if needed.
        </p>
      </div>

      <!-- Form -->
      <div v-else class="rounded-lg bg-white p-6 shadow">
        <form @submit.prevent="handleSubmit">
          <!-- Date field -->
          <div class="mb-4">
            <label for="date" class="block text-sm font-medium text-gray-700">
              Date <span class="text-red-500">*</span>
            </label>
            <input
              id="date"
              v-model="date"
              type="date"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              :class="{ 'border-red-300': fieldErrors.date }"
            />
            <p v-if="fieldErrors.date" class="mt-1 text-sm text-red-600">{{ fieldErrors.date }}</p>
          </div>

          <!-- Time field -->
          <div class="mb-4">
            <label for="time" class="block text-sm font-medium text-gray-700">
              Time <span class="text-red-500">*</span>
            </label>
            <input
              id="time"
              v-model="time"
              type="time"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              :class="{ 'border-red-300': fieldErrors.time }"
            />
            <p v-if="fieldErrors.time" class="mt-1 text-sm text-red-600">{{ fieldErrors.time }}</p>
          </div>

          <!-- Location field -->
          <div class="mb-4">
            <label for="location" class="block text-sm font-medium text-gray-700">
              Location <span class="text-red-500">*</span>
            </label>
            <input
              id="location"
              v-model="location"
              type="text"
              maxlength="200"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              :class="{ 'border-red-300': fieldErrors.location }"
              placeholder="e.g., Scout Office, Troop Meeting Room"
            />
            <p v-if="fieldErrors.location" class="mt-1 text-sm text-red-600">{{ fieldErrors.location }}</p>
          </div>

          <!-- Attendees section -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Attendees <span class="text-red-500">*</span>
            </label>
            <p v-if="fieldErrors.attendees" class="mb-2 text-sm text-red-600">{{ fieldErrors.attendees }}</p>
            
            <div v-for="(attendee, index) in attendees" :key="index" class="mb-3 flex gap-2">
              <div class="flex-1">
                <input
                  v-model="attendee.name"
                  type="text"
                  maxlength="100"
                  placeholder="Name"
                  class="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  :class="{ 'border-red-300': fieldErrors[`attendee_${index}_name`] }"
                />
                <p v-if="fieldErrors[`attendee_${index}_name`]" class="mt-1 text-sm text-red-600">
                  {{ fieldErrors[`attendee_${index}_name`] }}
                </p>
              </div>
              <div class="flex-1">
                <input
                  v-model="attendee.email"
                  type="email"
                  placeholder="Email"
                  class="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  :class="{ 'border-red-300': fieldErrors[`attendee_${index}_email`] }"
                />
                <p v-if="fieldErrors[`attendee_${index}_email`]" class="mt-1 text-sm text-red-600">
                  {{ fieldErrors[`attendee_${index}_email`] }}
                </p>
              </div>
              <button
                type="button"
                @click="removeAttendee(index)"
                class="rounded-md bg-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-200"
                :disabled="attendees.length === 1"
              >
                Remove
              </button>
            </div>
            
            <button
              type="button"
              @click="addAttendee"
              class="rounded-md bg-blue-100 px-3 py-2 text-sm text-blue-700 hover:bg-blue-200"
              :disabled="attendees.length >= 12"
            >
              Add Attendee
            </button>
            <p class="mt-1 text-sm text-gray-500">
              {{ attendees.length }} of 12 attendees
            </p>
          </div>

          <!-- Outcome field -->
          <div class="mb-6">
            <label for="outcome" class="block text-sm font-medium text-gray-700">
              Outcome
            </label>
            <select
              id="outcome"
              v-model="outcome"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="pending">Pending</option>
              <option value="passed">Passed</option>
              <option value="not_passed">Not Passed</option>
            </select>
          </div>

          <!-- Privacy note -->
          <div class="mb-6 rounded-lg bg-blue-50 p-4">
            <p class="text-sm text-blue-800">
              <strong>Privacy Note:</strong> Names and emails entered here are used only to schedule this Board of Review.
            </p>
          </div>

          <!-- Submit error -->
          <div v-if="submitError" class="mb-6 rounded-lg bg-red-50 p-4">
            <p class="text-sm text-red-800">{{ submitError }}</p>
          </div>

          <!-- Action buttons -->
          <div class="flex gap-3">
            <button
              type="submit"
              class="flex-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
              :disabled="loading"
            >
              {{ loading ? 'Saving...' : 'Save Board of Review Details' }}
            </button>
            <button
              type="button"
              @click="handleReset"
              class="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              :disabled="loading"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      <!-- Saved values display -->
      <div v-if="borData && !showSuccessMessage" class="mt-6 rounded-lg bg-white p-6 shadow">
        <h2 class="mb-4 text-lg font-semibold text-gray-900">Saved Board of Review Details</h2>
        <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt class="text-sm font-medium text-gray-500">Date</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ borData.date }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Time</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ borData.time }}</dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="text-sm font-medium text-gray-500">Location</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ borData.location }}</dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="text-sm font-medium text-gray-500">Attendees</dt>
            <dd class="mt-1 text-sm text-gray-900">
              <ul class="list-disc list-inside">
                <li v-for="(attendee, index) in borData.attendees" :key="index">
                  {{ attendee.name }} ({{ attendee.email }})
                </li>
              </ul>
            </dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Outcome</dt>
            <dd class="mt-1 text-sm text-gray-900 capitalize">{{ borData.outcome.replace('_', ' ') }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>