// PDF generation Cloud Function: generates filled PDFs and returns download URLs.
import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { getStorage } from 'firebase-admin/storage'
import { generatePdf, type FormType } from './pdf/generate'
import { mapAdvancementReportData } from './pdf/mappings/advancementReport'
import { mapInfoCardData } from './pdf/mappings/infoCard'
import type { Scout } from '../../shared/src/types'

// CORS configuration for development
const corsOrigins = [
  'http://localhost:5173', // Vite dev server
  'http://localhost:3000', // Alternative dev port
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000'
]

interface GeneratePdfRequest {
  scoutId: string
  form: FormType
}

interface GeneratePdfResponse {
  downloadUrl: string
  fileName: string
}

// Generates a PDF for a scout and returns a signed download URL.
export const generatePdfCallable = onCall<GeneratePdfRequest, Promise<GeneratePdfResponse>>(
  { cors: corsOrigins },
  async (request) => {
    // Verify the user is authenticated
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be signed in')
    }

    const coachId = request.auth.uid
    const { scoutId, form } = request.data

    // Validate input
    if (!scoutId || !form) {
      throw new HttpsError('invalid-argument', 'scoutId and form are required')
    }

    const validForms: FormType[] = ['advancement-report', 'info-card']
    if (!validForms.includes(form)) {
      throw new HttpsError('invalid-argument', `Invalid form type: ${form}`)
    }

    const db = getFirestore()
    const storage = getStorage()

    // Get the scout document
    const scoutDoc = await db.collection('scouts').doc(scoutId).get()
    
    if (!scoutDoc.exists) {
      throw new HttpsError('not-found', 'Scout not found')
    }

    const scout = scoutDoc.data() as Scout

    // Verify the coach owns this scout
    if (scout.coachId !== coachId) {
      throw new HttpsError('permission-denied', 'Coach does not own this scout')
    }

    // Map scout data to PDF fields based on form type
    let pdfData: Record<string, string>
    
    if (form === 'advancement-report') {
      const mapped = mapAdvancementReportData(scout)
      pdfData = Object.entries(mapped).reduce((acc, [key, value]) => {
        acc[key] = String(value)
        return acc
      }, {} as Record<string, string>)
    } else {
      const mapped = mapInfoCardData(scout)
      pdfData = Object.entries(mapped).reduce((acc, [key, value]) => {
        acc[key] = String(value)
        return acc
      }, {} as Record<string, string>)
    }

    // Generate the PDF
    const pdfBytes = await generatePdf(form, pdfData)

    // Upload to Storage
    const timestamp = Date.now()
    const fileName = `${form}-${timestamp}.pdf`
    const storagePath = `generated/${coachId}/${scoutId}/${fileName}`
    
    const bucket = storage.bucket()
    const file = bucket.file(storagePath)
    
    await file.save(pdfBytes, {
      contentType: 'application/pdf',
      metadata: {
        cacheControl: 'public, max-age=3600',
      },
    })

    // Generate a signed URL (15 minutes)
    // In the emulator, signed URLs may not work due to missing credentials
    let downloadUrl: string
    try {
      const [url] = await file.getSignedUrl({
        action: 'read',
        version: 'v4',
        expires: Date.now() + 15 * 60 * 1000, // 15 minutes
      })
      downloadUrl = url
    } catch (_error) {
      // In emulator environment, fall back to the emulator Storage URL
      // The emulator runs on port 9199
      const emulatorUrl = `http://localhost:9199/v0/b/${bucket.name}/o/${encodeURIComponent(storagePath)}?alt=media`
      downloadUrl = emulatorUrl
    }

    // Log activity (form name only, no sensitive data)
    await db.collection('scouts').doc(scoutId).collection('activity').add({
      type: 'pdf_generated',
      form,
      coachId,
      timestamp: FieldValue.serverTimestamp(),
    })

    return {
      downloadUrl,
      fileName,
    }
  }
)