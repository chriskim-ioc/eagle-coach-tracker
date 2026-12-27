// Development-only UI showcase. Shows all components in all variants.
<script setup lang="ts">
import { ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import AppCard from '@/components/ui/AppCard.vue'
import StatusChip from '@/components/ui/StatusChip.vue'
import UrgencyBadge from '@/components/ui/UrgencyBadge.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import { REQUIREMENT_STATUSES } from '@shared/constants'

const inputValue = ref('')
const selectValue = ref('')
const textareaValue = ref('')

const selectOptions = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
]
</script>

<template>
  <div class="min-h-screen bg-gray-50 p-8">
    <div class="max-w-4xl mx-auto space-y-8">
      <h1 class="text-3xl font-bold text-brand-600">UI Component Showcase</h1>
      
      <!-- Buttons -->
      <AppCard title="Buttons">
        <div class="space-y-4">
          <div>
            <h4 class="text-sm font-medium mb-2">Primary</h4>
            <AppButton variant="primary">Primary Button</AppButton>
            <AppButton variant="primary" loading>Loading Button</AppButton>
          </div>
          <div>
            <h4 class="text-sm font-medium mb-2">Secondary</h4>
            <AppButton variant="secondary">Secondary Button</AppButton>
          </div>
          <div>
            <h4 class="text-sm font-medium mb-2">Danger</h4>
            <AppButton variant="danger">Danger Button</AppButton>
          </div>
        </div>
      </AppCard>
      
      <!-- Inputs -->
      <AppCard title="Inputs">
        <div class="space-y-4">
          <AppInput
            v-model="inputValue"
            label="Text Input"
            placeholder="Enter text..."
          />
          <AppInput
            v-model="inputValue"
            label="Input with Error"
            error="This field is required"
          />
          <AppInput
            v-model="inputValue"
            label="Required Input"
            required
          />
        </div>
      </AppCard>
      
      <!-- Selects -->
      <AppCard title="Selects">
        <div class="space-y-4">
          <AppSelect
            v-model="selectValue"
            label="Select Option"
            :options="selectOptions"
          />
          <AppSelect
            v-model="selectValue"
            label="Select with Error"
            :options="selectOptions"
            error="Please select an option"
          />
        </div>
      </AppCard>
      
      <!-- Textareas -->
      <AppCard title="Textareas">
        <div class="space-y-4">
          <AppTextarea
            v-model="textareaValue"
            label="Textarea"
            placeholder="Enter text..."
          />
          <AppTextarea
            v-model="textareaValue"
            label="Textarea with Error"
            error="This field is required"
          />
        </div>
      </AppCard>
      
      <!-- Status Chips -->
      <AppCard title="Status Chips">
        <div class="flex flex-wrap gap-2">
          <StatusChip
            v-for="status in REQUIREMENT_STATUSES"
            :key="status"
            :status="status"
          />
        </div>
      </AppCard>
      
      <!-- Urgency Badges -->
      <AppCard title="Urgency Badges">
        <div class="flex flex-wrap gap-2">
          <UrgencyBadge urgency="green" />
          <UrgencyBadge urgency="yellow" />
          <UrgencyBadge urgency="red" />
        </div>
      </AppCard>
      
      <!-- Progress Bar -->
      <AppCard title="Progress Bar">
        <div class="space-y-4">
          <div>
            <p class="text-sm mb-2">0%</p>
            <ProgressBar :percent="0" />
          </div>
          <div>
            <p class="text-sm mb-2">50%</p>
            <ProgressBar :percent="50" />
          </div>
          <div>
            <p class="text-sm mb-2">100%</p>
            <ProgressBar :percent="100" />
          </div>
        </div>
      </AppCard>
    </div>
  </div>
</template>