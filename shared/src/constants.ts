// Constants for shared vocabulary. Ensures consistent naming across the codebase.

/** All requirement keys in display order. */
export const REQUIREMENT_KEYS = [
  'project_plan',
  'project_report',
  'letter_1',
  'letter_2',
  'letter_3',
  'letter_4',
  'statement_of_ambition',
  'rank_application',
] as const

/** Human-readable labels for requirement keys. */
export const REQUIREMENT_LABELS: Record<(typeof REQUIREMENT_KEYS)[number], string> = {
  project_plan: 'Project Plan (Workbook)',
  project_report: 'Project Report',
  letter_1: 'Letter of Recommendation 1',
  letter_2: 'Letter of Recommendation 2',
  letter_3: 'Letter of Recommendation 3',
  letter_4: 'Letter of Recommendation 4',
  statement_of_ambition: 'Statement of Ambition',
  rank_application: 'Eagle Rank Application',
}

/** All stage values in progression order. */
export const STAGES = [
  'collecting_documents',
  'submitted_to_council',
  'council_approved',
  'bor_scheduled',
  'bor_passed',
  'final_sent_to_council',
  'done',
] as const

/** Human-readable labels for stages. */
export const STAGE_LABELS: Record<(typeof STAGES)[number], string> = {
  collecting_documents: 'Collecting Documents',
  submitted_to_council: 'Submitted to Council',
  council_approved: 'Council Approved',
  bor_scheduled: 'BOR Scheduled',
  bor_passed: 'BOR Passed',
  final_sent_to_council: 'Final Application Sent to Council',
  done: 'Done',
}

/** Requirement statuses in review order. */
export const REQUIREMENT_STATUSES = [
  'not_submitted',
  'submitted',
  'under_review',
  'needs_correction',
  'complete',
] as const

/** Human-readable labels for requirement statuses. */
export const STATUS_LABELS: Record<(typeof REQUIREMENT_STATUSES)[number], string> = {
  not_submitted: 'Not submitted',
  submitted: 'Submitted',
  under_review: 'Under review',
  needs_correction: 'Needs correction',
  complete: 'Complete',
}

/** Colors for urgency indicators. */
export const URGENCY_COLORS = {
  green: '#16a34a',
  yellow: '#ca8a04',
  red: '#dc2626',
} as const

/** Days left at or below this are urgent (red). */
export const URGENCY_RED_DAYS = 90

/** Days left at or below this need attention (yellow); above it is green. */
export const URGENCY_YELLOW_DAYS = 180