// Pure functions for business logic. No Firebase or browser APIs. Testable in isolation.
import type { Requirement, Stage } from './types'
import { REQUIREMENT_KEYS } from './constants'

/** Calculate the 18th birthday from date of birth. Returns ISO date string. */
export function eagleDeadline(dateOfBirth: string): string {
  const dob = new Date(dateOfBirth + 'T00:00:00Z')
  const deadline = new Date(dob)
  deadline.setUTCFullYear(dob.getUTCFullYear() + 18)
  
  // Handle leap day (Feb 29) by moving to Feb 28
  if (dob.getUTCMonth() === 1 && dob.getUTCDate() === 29) {
    deadline.setUTCDate(28)
    deadline.setUTCMonth(1) // Ensure month is February
  }
  
  return deadline.toISOString().split('T')[0]
}

/**
 * Calculate progress from requirement statuses.
 * Returns { completed, total, percent } counting only complete.
 */
export function calculateProgress(requirements: Record<string, Requirement>): { completed: number; total: number; percent: number } {
  const totalRequirements = REQUIREMENT_KEYS.length
  const completedCount = REQUIREMENT_KEYS.filter((key) => requirements[key]?.status === 'complete').length

  return {
    completed: completedCount,
    total: totalRequirements,
    percent: Math.round((completedCount / totalRequirements) * 100),
  }
}

/**
 * Get the list of requirements that need attention (status needs_correction).
 */
export function needsAttention(requirements: Record<string, Requirement>): Requirement[] {
  return REQUIREMENT_KEYS
    .filter((key) => requirements[key]?.status === 'needs_correction')
    .map((key) => requirements[key])
}

/**
 * Check if a scout is ready to submit to council (all requirements complete).
 */
export function isReadyForCouncil(requirements: Record<string, Requirement>): boolean {
  return REQUIREMENT_KEYS.every((key) => requirements[key]?.status === 'complete')
}

/**
 * Get the next stage in the progression. Returns null if already at final stage.
 */
export function getNextStage(currentStage: Stage): Stage | null {
  const stageOrder: Stage[] = [
    'collecting_documents',
    'submitted_to_council',
    'council_approved',
    'bor_scheduled',
    'bor_passed',
    'final_sent_to_council',
    'done',
  ]

  const currentIndex = stageOrder.indexOf(currentStage)
  if (currentIndex === -1 || currentIndex === stageOrder.length - 1) {
    return null
  }

  return stageOrder[currentIndex + 1] ?? null
}

/**
 * Check if a stage transition is valid.
 * "Submitted to council" requires readyForCouncil to be true.
 * All other transitions are allowed (forward only).
 */
export function canAdvanceStage(currentStage: Stage, newStage: Stage, readyForCouncil: boolean): boolean {
  const stageOrder: Stage[] = [
    'collecting_documents',
    'submitted_to_council',
    'council_approved',
    'bor_scheduled',
    'bor_passed',
    'final_sent_to_council',
    'done',
  ]

  const currentIndex = stageOrder.indexOf(currentStage)
  const newIndex = stageOrder.indexOf(newStage)

  // Must move forward, not backward
  if (newIndex <= currentIndex) {
    return false
  }

  // "Submitted to council" requires readyForCouncil
  if (newStage === 'submitted_to_council' && !readyForCouncil) {
    return false
  }

  // Only allow moving to the next stage (no skipping)
  if (newIndex !== currentIndex + 1) {
    return false
  }

  return true
}

/**
 * Calculate urgency based on days until deadline.
 * Red: deadline passed or ≤90 days, Yellow: 91-180 days, Green: >180 days
 */
export function calculateUrgency(eagleDeadline: string, today: string): 'green' | 'yellow' | 'red' {
  const deadline = new Date(eagleDeadline + 'T00:00:00Z')
  const todayDate = new Date(today + 'T00:00:00Z')

  const daysDiff = Math.ceil((deadline.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24))

  if (daysDiff <= 90) return 'red'
  if (daysDiff <= 180) return 'yellow'
  return 'green'
}