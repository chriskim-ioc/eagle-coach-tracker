// Field discovery script: extracts and documents PDF form fields from template files.
import { PDFDocument } from 'pdf-lib'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'

interface PdfField {
  name: string
  type: string
}

// Extracts all form fields from a PDF and saves them to JSON.
async function extractPdfFields(pdfPath: string, outputDir: string): Promise<void> {
  if (!existsSync(pdfPath)) {
    console.error(`PDF file not found: ${pdfPath}`)
    return
  }

  const pdfBytes = readFileSync(pdfPath)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  
  const form = pdfDoc.getForm()
  const fields = form.getFields()
  
  const fieldList: PdfField[] = fields.map(field => ({
    name: field.getName(),
    type: field.constructor.name,
  }))
  
  // Create output directory if it doesn't exist
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true })
  }
  
  // Extract form name from path
  const formName = pdfPath.split('/').pop()?.replace('.pdf', '') || 'unknown'
  const outputPath = join(outputDir, `${formName}.json`)
  
  writeFileSync(outputPath, JSON.stringify(fieldList, null, 2))
  
  console.log(`Extracted ${fieldList.length} fields from ${pdfPath}`)
  console.log(`Saved to: ${outputPath}`)
  console.log('\nFields:')
  fieldList.forEach(field => {
    console.log(`  - ${field.name} (${field.type})`)
  })
}

// Main execution
async function main(): Promise<void> {
  const assetsDir = join(__dirname, '../assets')
  const outputDir = join(__dirname, '../docs/pdf-fields')
  
  const pdfFiles = [
    'Eagle_Advancement_Report_template.pdf',
    'Eagle_info_Card_2025_template.pdf',
  ]
  
  for (const pdfFile of pdfFiles) {
    const pdfPath = join(assetsDir, pdfFile)
    await extractPdfFields(pdfPath, outputDir)
    console.log('\n' + '='.repeat(60) + '\n')
  }
}

main().catch(console.error)