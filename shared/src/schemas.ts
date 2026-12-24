// Zod schemas for validating Scout and related data. Ensures type safety at runtime.
import { z } from 'zod'

/** ISO date string YYYY-MM-DD */
export const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD format')

export const requirementStatusSchema = z.enum([
  'not_submitted',
  'submitted',
  'under_review',
  'needs_correction',
  'complete',
])

export const requirementKeySchema = z.enum([
  'project_plan',
  'project_report',
  'letter_1',
  'letter_2',
  'letter_3',
  'letter_4',
  'statement_of_ambition',
  'rank_application',
])

export const stageSchema = z.enum([
  'collecting_documents',
  'submitted_to_council',
  'council_approved',
  'bor_scheduled',
  'bor_passed',
  'final_sent_to_council',
  'done',
])

export const coachRoleSchema = z.enum(['admin', 'coach'])

export const tokenTypeSchema = z.enum(['scout', 'unit', 'bor'])

export const urgencySchema = z.enum(['green', 'yellow', 'red'])

export const requirementSchema = z.object({
  key: requirementKeySchema,
  status: requirementStatusSchema,
  message: z.string().optional(),
  coachNotes: z.string().optional(),
  updatedAt: dateStringSchema.optional(),
  updatedBy: z.string().optional(),
})

export const projectSchema = z.object({
  title: z.string().min(1),
  beneficiaryRepName: z.string().min(1),
  address: z.string().min(1),
  cost: z.number().positive().optional(),
  hours: z.number().positive().optional(),
})

export const borSchema = z.object({
  date: dateStringSchema.optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:MM format').optional(),
  location: z.string().optional(),
  status: requirementStatusSchema.optional(),
  attendees: z.array(z.object({ name: z.string(), email: z.string().email() })).optional(),
  submittedBy: z.string().optional(),
})

export const scoutSchema = z.object({
  id: z.string(),
  coachId: z.string(),
  unitId: z.string(),
  name: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  birthdate: dateStringSchema,
  parentName: z.string().optional(),
  parentEmail: z.string().email().optional(),
  eagleDeadline: dateStringSchema,
  stage: stageSchema,
  requirements: z.record(requirementKeySchema, requirementSchema),
  project: projectSchema.optional(),
  bor: borSchema.optional(),
  scoutTokenHash: z.string(),
  createdAt: dateStringSchema.optional(),
  updatedAt: dateStringSchema.optional(),
  needsAttention: z.boolean().optional(),
  progress: z.number().min(0).max(100).optional(),
  readyForCouncil: z.boolean().optional(),
})

export const unitSchema = z.object({
  id: z.string(),
  troopNumber: z.string().min(1),
  councilDistrict: z.string().min(1),
  leaderTokenHash: z.string(),
  leaderContact: z.string().optional(),
  createdAt: dateStringSchema.optional(),
  updatedAt: dateStringSchema.optional(),
})

export const coachSchema = z.object({
  uid: z.string(),
  name: z.string().min(1),
  email: z.string().email(),
  role: coachRoleSchema,
  createdAt: dateStringSchema.optional(),
})

export const activitySchema = z.object({
  id: z.string(),
  scoutId: z.string(),
  requirementKey: requirementKeySchema.optional(),
  oldStatus: requirementStatusSchema.optional(),
  newStatus: requirementStatusSchema.optional(),
  stage: stageSchema.optional(),
  changedBy: z.string(),
  changedAt: dateStringSchema,
  message: z.string().optional(),
})

/** Validates a form input for creating or editing a scout. */
export const scoutFormSchema = scoutSchema.omit({
  id: true,
  coachId: true,
  requirements: true,
  progress: true,
  needsAttention: true,
  readyForCouncil: true,
})