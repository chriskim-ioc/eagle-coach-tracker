// PDF generation panel: allows coaches to generate and download PDFs for scouts.
<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Scout } from '@shared/types'
import { generatePdf, checkMissingData, type FormType } from '@/lib/api/pdf'

const props = defineProps<{
  scout: Scout
}>()

const isGenerating = ref(false)
const generatedPdfUrl = ref<string | null>(null)
const generatedPdfName = ref<string | null>(null)
const errorMessage = ref<string | null>(null)
const selectedForm = ref<FormType>('advancement-report')

const forms: Array<{ value: FormType; label: string; description: string }> = [
  {
    value: 'advancement-report',
    label: 'Eagle Advancement Report',
    description: 'Official report for council submission',
  },
  {
    value: 'info-card',
    label: 'Eagle Info Card',
    description: 'Summary card with project details',
  },
]

const missingData = computed(() => {
  return checkMissingData(props.scout, selectedForm.value)
})

// Generates the selected PDF form.
async function handleGenerate(): Promise<void> {
  isGenerating.value = true
  errorMessage.value = null
  generatedPdfUrl.value = null
  generatedPdfName.value = null

  try {
    const result = await generatePdf(props.scout.id, selectedForm.value)
    generatedPdfUrl.value = result.downloadUrl
    generatedPdfName.value = result.fileName
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to generate PDF'
  } finally {
    isGenerating.value = false
  }
}
</script>

<template>
  <div class="bg-white rounded-card shadow p-6">
    <h3 class="text-lg font-semibold mb-4">Documents to Print</h3>

    <!-- Form selection -->
    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">Select form:</label>
      <div class="space-y-2">
        <label
          v-for="form in forms"
          :key="form.value"
          class="flex items-start cursor-pointer"
        >
          <input
            v-model="selectedForm"
            type="radio"
            :value="form.value"
            name="form"
            class="mt-1 mr-3"
          />
          <div>
            <div class="font-medium text-gray-900">{{ form.label }}</div>
            <div class="text-sm text-gray-500">{{ form.description }}</div>
          </div>
        </label>
      </div>
    </div>

    <!-- Missing data warning -->
    <div v-if="missingData.length > 0" class="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <p class="text-sm font-medium text-yellow-900 mb-2">
        ⚠️ Missing data for this form:
      </p>
      <ul class="text-sm text-yellow-800 list-disc list-inside">
        <li v-for="item in missingData" :key="item">{{ item }}</li>
      </ul>
      <p class="text-sm text-yellow-700 mt-2">
        You can still generate the PDF, but some fields will be blank.
      </p>
    </div>

    <!-- Generate button -->
    <button
      @click="handleGenerate"
      :disabled="isGenerating"
      class="w-full bg-brand-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span v-if="isGenerating">Generating...</span>
      <span v-else>Generate PDF</span>
    </button>

    <!-- Error message -->
    <div v-if="errorMessage" class="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
      <p class="text-sm text-red-800">{{ errorMessage }}</p>
    </div>

    <!-- Success message with download link -->
    <div v-if="generatedPdfUrl" class="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
      <p class="text-sm font-medium text-green-900 mb-2">
        ✓ PDF generated successfully!
      </p>
      <a
        :href="generatedPdfUrl"
        target="_blank"
        class="inline-block bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700"
      >
        Open PDF
      </a>
      <p class="text-sm text-green-700 mt-2">
        Download link expires in 15 minutes.
      </p>
    </div>
  </div>
</template>