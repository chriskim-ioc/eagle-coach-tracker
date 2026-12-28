// Pure business logic for the Eagle Scout tracker. No Firebase or browser APIs.
import type { Requirement, Stage, Urgency } from './types'
import { REQUIREMENT_KEYS, STAGES, URGENCY_RED_DAYS, URGENCY_YELLOW_DAYS } from './constants'

/** Milliseconds in one day, used for all date arithmetic. */
const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Converts a YYYY-MM-DD string to UTC milliseconds. Throws on invalid input. */
export function parseIsoDate(iso: string): number {
  const parsed = new Date(`${iso}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid date: ${iso}`)
  }
  if (parsed.toISOString().slice(0, 10) !== iso) {
    throw new Error(`Invalid date: ${iso}`)
  }
  return parsed.getTime()
}

/** Whole days from `from` to `to` (to minus from). */
export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((parseIsoDate(toIso) - parseIsoDate(fromIso)) / MS_PER_DAY)
}

/** The 18th birthday, as an ISO date. A Feb 29 birthday gives Feb 28 (per D4). */
export function eagleDeadline(dateOfBirth: string): string {
  const time = parseIsoDate(dateOfBirth)
  const birthday = new Date(time)
  const year = birthday.getUTCFullYear() + 18
  const month = birthday.getUTCMonth()
  const day = birthday.getUTCDate()

  // A leap-day birthday has no Feb 29 in most years, so use Feb 28.
  if (month === 1 && day === 29) {
    return formatIsoDate(year, month, 28)
  }
  return formatIsoDate(year, month, day)
}

/** Formats UTC year, month (0-11), and day as a YYYY-MM-DD string. */
function formatIsoDate(year: number, month: number, day: number): string {
  const padded = (value: number) => String(value).padStart(2, '0')
  return `${year}-${padded(month + 1)}-${padded(day)}`
}

/** Counts complete requirements. Returns completed, total, and rounded percent. */
export function progress(requirements: Requirement[]): { completed: number; total: number; percent: number } {
  const total = requirements.length
  const completed = requirements.filter((item) => item.status === 'complete').length
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0
  return { completed, total, percent }
}

/** True only when all 8 tracked requirements are present and complete. */
export function readyForCouncil(requirements: Requirement[]): boolean {
  return REQUIREMENT_KEYS.every((key) =>
    requirements.some((item) => item.key === key && item.status === 'complete'),
  )
}

/** The requirements still needing correction, in their original order. */
export function needsAttention(requirements: Requirement[]): Requirement[] {
  return requirements.filter((item) => item.status === 'needs_correction')
}

/** The next stage after `current`, or null when already done. */
export function getNextStage(current: Stage): Stage | null {
  const index = STAGES.indexOf(current)
  if (index < 0 || index === STAGES.length - 1) return null
  return STAGES[index + 1] ?? null
}

/**
 * True only when `to` is the next stage in order. An admin override allows any
 * different stage. "Submitted to council" also requires all requirements complete.
 */
export function canTransition(
  from: Stage,
  to: Stage,
  adminOverride = false,
  allRequirementsComplete = true,
): boolean {
  if (adminOverride) return from !== to
  if (to !== getNextStage(from)) return false
  if (to === 'submitted_to_council' && !allRequirementsComplete) return false
  return true
}

/** How close the age-out deadline is: red at 90 days or fewer, yellow to 180. */
export function urgency(deadline: string, today: string): Urgency {
  const daysLeft = daysBetween(today, deadline)
  if (daysLeft <= URGENCY_RED_DAYS) return 'red'
  if (daysLeft <= URGENCY_YELLOW_DAYS) return 'yellow'
  return 'green'
}

/** Whole days left until a deadline, negative when the deadline has passed. */
export function daysUntilDeadline(deadline: string, today: string): number {
  return daysBetween(today, deadline)
}