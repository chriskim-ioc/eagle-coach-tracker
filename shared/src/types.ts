// Shared type definitions for Eagle Coach Tracker. Used by both web app and Cloud Functions.

/** Coach's role in the system. Admin can see all scouts; coach sees only their own. */
export type CoachRole = 'admin' | 'coach'

/** Scout requirement status. Order matters for progress calculation. */
export type RequirementStatus =
  | 'not_submitted'
  | 'submitted'
  | 'under_review'
  | 'needs_correction'
  | 'complete'

/** The eight tracked Eagle Scout requirements. */
export type RequirementKey =
  | 'project_plan'
  | 'project_report'
  | 'letter_1'
  | 'letter_2'
  | 'letter_3'
  | 'letter_4'
  | 'statement_of_ambition'
  | 'rank_application'

/** Process stage for the Eagle Scout application. */
export type Stage =
  | 'collecting_documents'
  | 'submitted_to_council'
  | 'council_approved'
  | 'bor_scheduled'
  | 'bor_passed'
  | 'final_sent_to_council'
  | 'done'

/** Type of secret link token. Scout link is read-only; BOR link allows write. */
export type TokenType = 'scout' | 'unit' | 'bor'

/** Urgency indicator for age-out deadline. */
export type Urgency = 'green' | 'yellow' | 'red'

/** A single requirement item with status and messages. */
export interface Requirement {
  key: RequirementKey
  status: RequirementStatus
  message?: string
  coachNotes?: string
  updatedAt?: string
  updatedBy?: string
}

/** Service project details. */
export interface Project {
  title: string
  beneficiaryName: string
  beneficiaryAddress: string
  cost?: number
  hours?: number
}

/** Board of Review scheduling and attendees. */
export interface Bor {
  date?: string
  time?: string
  location?: string
  status?: RequirementStatus
  attendees?: Array<{ name: string; email: string }>
  submittedBy?: string
}

/** Date the scout reached each stage, keyed by stage name. */
export type StageDates = Partial<Record<Stage, string>>

/** Scout record stored in Firestore. */
export interface Scout {
  id: string
  coachId: string
  unitId: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  dateOfBirth: string // YYYY-MM-DD
  parentName?: string
  parentEmail?: string
  eagleDeadline: string // YYYY-MM-DD (18th birthday)
  stage: Stage
  stageDates: StageDates
  requirements: Record<RequirementKey, Requirement>
  project?: Project
  bor?: Bor
  scoutTokenHash: string
  borTokenHash?: string
  createdAt?: string
  updatedAt?: string
}

/** Unit record. */
export interface Unit {
  id: string
  coachId: string
  troopNumber: string
  councilDistrict: string
  leaderName: string
  leaderEmail: string
  leaderTokenHash: string
  createdAt?: string
  updatedAt?: string
}

/** Coach record. */
export interface Coach {
  uid: string
  name: string
  email: string
  role: CoachRole
  createdAt?: string
  updatedAt?: string
}

/** Activity log entry. */
export interface ActivityEntry {
  id: string
  scoutId: string
  requirementKey?: RequirementKey
  oldStatus?: RequirementStatus
  newStatus?: RequirementStatus
  stage?: Stage
  changedBy: string
  changedAt: string
  message?: string
}