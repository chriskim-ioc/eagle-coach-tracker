// BOR data panel: displays BOR details, allows coach to edit, and marks outcome.
<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { getBor, saveBor, markBorOutcome } from '@/lib/api/bor'
import { useAuthStore } from '@/stores/auth'
import type { BorRecord } from '@shared/bor'

const props = defineProps<{
  scoutId: string
  currentStage: string
}>()

const emit = defineEmits<{
  outcomeUpdated: []
}>()

const authStore = useAuthStore()

const borData = ref<BorRecord | null>(null)
const isEditing = ref(false)
const isSaving = ref(false)
const isMarkingOutcome = ref(false)
const errorMessage = ref<string | null>(null)

const editedBor = ref({
  date: '',
  time: '',
  location: '',
  attendees: [{ name: '', email: '' }],
})

const canMarkOutcome = computed(() => {
  return borData.value && borData.value.outcome === 'pending' && 
         (props.currentStage === 'bor_scheduled' || props.currentStage === 'council_approved')
})

onMounted(async () => {
  await loadBor()
})

async function loadBor() {
  try {
    borData.value = await getBor(props.scoutId)
    if (borData.value) {
      // Copy the data fields (without outcome/submittedAt/submittedVia)
      editedBor.value = {
        date: borData.value.date,
        time: borData.value.time,
        location: borData.value.location,
        attendees: borData.value.attendees,
      }
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to load BOR'
  }
}

function startEditing() {
  isEditing.value = true
}

function cancelEditing() {
  isEditing.value = false
  if (borData.value) {
    editedBor.value = {
      date: borData.value.date,
      time: borData.value.time,
      location: borData.value.location,
      attendees: borData.value.attendees,
    }
  } else {
    editedBor.value = {
      date: '',
      time: '',
      location: '',
      attendees: [{ name: '', email: '' }],
    }
  }
}

async function saveBorData() {
  if (!authStore.user) return
  
  isSaving.value = true
  errorMessage.value = null
  
  try {
    // Validate and save BOR data with outcome set to 'pending'
    const borToSave = {
      date: editedBor.value.date,
      time: editedBor.value.time,
      location: editedBor.value.location,
      attendees: editedBor.value.attendees,
      outcome: 'pending' as const,
    }
    
    await saveBor(props.scoutId, borToSave)
    
    // Reload BOR data
    await loadBor()
    isEditing.value = false
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to save BOR'
  } finally {
    isSaving.value = false
  }
}

async function markOutcome(outcome: 'passed' | 'not_passed') {
  if (!authStore.user) return
  
  isMarkingOutcome.value = true
  errorMessage.value = null
  
  try {
    await markBorOutcome(props.scoutId, outcome, authStore.user.uid)
    await loadBor()
    emit('outcomeUpdated')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to mark outcome'
  } finally {
    isMarkingOutcome.value = false
  }
}

function addAttendee() {
  editedBor.value.attendees.push({ name: '', email: '' })
}

function removeAttendee(index: number) {
  editedBor.value.attendees.splice(index, 1)
}
</script>

<template>
  <div class="bg-white rounded-card shadow p-6 mb-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-xl font-semibold">Board of Review</h3>
      <button
        v-if="!isEditing && borData"
        @click="startEditing"
        class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
      >
        Edit
      </button>
      <button
        v-else-if="!isEditing && !borData"
        @click="startEditing"
        class="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
      >
        Add BOR
      </button>
    </div>

    <div v-if="errorMessage" class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
      <p class="text-red-700">{{ errorMessage }}</p>
    </div>

    <!-- View Mode -->
    <div v-if="!isEditing && borData" class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <p class="text-gray-900">{{ borData.date }}</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Time</label>
          <p class="text-gray-900">{{ borData.time }}</p>
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <p class="text-gray-900">{{ borData.location }}</p>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Attendees</label>
        <ul class="space-y-1">
          <li v-for="(attendee, index) in borData.attendees" :key="index" class="text-gray-900">
            {{ attendee.name }} ({{ attendee.email }})
          </li>
        </ul>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Outcome</label>
        <p class="text-gray-900 capitalize">{{ borData.outcome.replace('_', ' ') }}</p>
      </div>

      <!-- Mark Outcome Buttons -->
      <div v-if="canMarkOutcome" class="pt-4 border-t border-gray-200">
        <p class="text-sm text-gray-600 mb-3">Mark the BOR outcome:</p>
        <div class="flex gap-3">
          <button
            @click="markOutcome('passed')"
            :disabled="isMarkingOutcome"
            class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Mark BOR passed
          </button>
          <button
            @click="markOutcome('not_passed')"
            :disabled="isMarkingOutcome"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Mark BOR not passed
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Mode -->
    <div v-else-if="isEditing" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Date <span class="text-red-600">*</span>
        </label>
        <input
          v-model="editedBor.date"
          type="date"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Time <span class="text-red-600">*</span>
        </label>
        <input
          v-model="editedBor.time"
          type="time"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Location <span class="text-red-600">*</span>
        </label>
        <textarea
          v-model="editedBor.location"
          rows="2"
          placeholder="Enter BOR location..."
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
          required
        ></textarea>
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="block text-sm font-medium text-gray-700">
            Attendees <span class="text-red-600">*</span>
          </label>
          <button
            @click="addAttendee"
            :disabled="editedBor.attendees.length >= 12"
            class="px-3 py-1 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Add attendee
          </button>
        </div>
        <div class="space-y-3">
          <div v-for="(attendee, index) in editedBor.attendees" :key="index" class="flex gap-3">
            <input
              v-model="attendee.name"
              type="text"
              placeholder="Name"
              class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
              required
            />
            <input
              v-model="attendee.email"
              type="email"
              placeholder="Email"
              class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-600"
              required
            />
            <button
              @click="removeAttendee(index)"
              :disabled="editedBor.attendees.length <= 1"
              class="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Remove
            </button>
          </div>
        </div>
      </div>

      <div class="flex gap-3">
        <button
          @click="saveBorData"
          :disabled="isSaving"
          class="flex-1 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {{ isSaving ? 'Saving...' : 'Save' }}
        </button>
        <button
          @click="cancelEditing"
          class="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-gray-600">
      No Board of Review scheduled yet.
    </div>
  </div>
</template>