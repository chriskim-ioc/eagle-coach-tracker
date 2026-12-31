// PDF generation: fills PDF templates with scout data using pdf-lib.
import { PDFDocument } from 'pdf-lib'
import { readFileSync } from 'fs'
import { join } from 'path'

export type FormType = 'advancement-report' | 'info-card'

// Generates a PDF by filling template fields with provided data.
export async function generatePdf(
  formType: FormType,
  data: Record<string, string>
): Promise<Uint8Array> {
  const templatePath = getTemplatePath(formType)
  const templateBytes = readFileSync(templatePath)
  
  const pdfDoc = await PDFDocument.load(templateBytes)
  const form = pdfDoc.getForm()
  
  // Fill each field with the provided data
  for (const [fieldName, value] of Object.entries(data)) {
    try {
      const field = form.getField(fieldName)
      if (field) {
        // setText works for text fields
        if ('setText' in field && typeof field.setText === 'function') {
          field.setText(value)
        }
      }
    } catch (_error) {
      // Field doesn't exist in the form - skip it silently
      console.warn(`Field "${fieldName}" not found in template`)
    }
  }
  
  // Save the filled PDF (don't flatten, so fields can be edited manually)
  return pdfDoc.save()
}

// Returns the path to the PDF template file.
function getTemplatePath(formType: FormType): string {
  // Use process.cwd() to get the functions directory, then go up to the assets folder
  const assetsDir = join(process.cwd(), 'assets')
  
  switch (formType) {
    case 'advancement-report':
      return join(assetsDir, 'Eagle_Advancement_Report_template.pdf')
    case 'info-card':
      return join(assetsDir, 'Eagle_info_Card_2025_template.pdf')
    default:
      throw new Error(`Unknown form type: ${formType}`)
  }
}