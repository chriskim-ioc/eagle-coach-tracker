// BOR (Board of Review) data model and validation schemas.
import { z } from 'zod'
import { dateStringSchema } from './schemas'

/**
 * Zod schema for BOR attendee.
 * Validates name and email with length and format constraints.
 */
export const borAttendeeSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  email: z.string().email('Invalid email address'),
})

/**
 * Zod schema for BOR data.
 * Validates all fields including date, time, location, and attendees.
 */
export const borDataSchema = z.object({
  date: dateStringSchema,
  time: z.string().min(1, 'Time is required'),
  location: z.string().min(1, 'Location is required').max(200, 'Location must be 200 characters or less'),
  attendees: z.array(borAttendeeSchema).min(1, 'At least one attendee is required').max(12, 'Maximum 12 attendees allowed'),
  outcome: z.enum(['pending', 'passed', 'not_passed']),
})

/**
 * Type for BOR attendee.
 */
export type BorAttendee = z.infer<typeof borAttendeeSchema>

/**
 * Type for BOR data.
 */
export type BorData = z.infer<typeof borDataSchema>

/**
 * Type for complete BOR record (includes metadata).
 */
export interface BorRecord {
  date: string
  time: string
  location: string
  attendees: BorAttendee[]
  submittedAt: string
  submittedVia: 'link' | 'coach'
  outcome: 'pending' | 'passed' | 'not_passed'
}

/**
 * Validates that a string contains no HTML tags.
 * Returns the cleaned string or throws if HTML is detected.
 */
export function validateNoHtml(text: string): string {
  // Check for HTML tags (simple pattern - matches < followed by letters)
  if (/<[a-zA-Z][^>]*>/.test(text)) {
    throw new Error('HTML tags are not allowed')
  }
  return text
}

/**
 * Validates BOR data and checks for HTML tags in text fields.
 * Returns validated data or throws with error message.
 */
export function validateBorData(data: unknown): BorData {
  const validated = borDataSchema.parse(data)
  
  // Validate no HTML in text fields
  validateNoHtml(validated.location)
  validated.attendees.forEach(attendee => {
    validateNoHtml(attendee.name)
  })
  
  // Validate date is today or later
  const today = new Date().toISOString().split('T')[0] ?? new Date().toISOString()
  if (validated.date < today) {
    throw new Error('BOR date must be today or later')
  }
  
  return validated
}