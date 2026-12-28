// Unit tests for shared business logic. Expected values come from the plan's tables.
import { describe, it, expect } from 'vitest'
import {
  eagleDeadline,
  progress,
  readyForCouncil,
  needsAttention,
  canTransition,
  getNextStage,
  urgency,
  daysUntilDeadline,
  daysBetween,
} from './logic'
import type { Requirement } from './types'

/** Builds a requirement entry. */
function makeRequirement(key: Requirement['key'], status: Requirement['status']): Requirement {
  return { key, status }
}

describe('eagleDeadline', () => {
  it('returns the same month and day 18 years later', () => {
    expect(eagleDeadline('2010-05-14')).toBe('2028-05-14')
    expect(eagleDeadline('2012-12-31')).toBe('2030-12-31')
  })

  it('maps a leap-day birthday to February 28', () => {
    expect(eagleDeadline('2008-02-29')).toBe('2026-02-28')
  })

  it('throws on an invalid date', () => {
    expect(() => eagleDeadline('2010-13-01')).toThrow()
    expect(() => eagleDeadline('not-a-date')).toThrow()
  })
})

describe('daysBetween', () => {
  it('counts whole days between two dates', () => {
    expect(daysBetween('2026-12-22', '2027-03-22')).toBe(90)
    expect(daysBetween('2026-12-22', '2026-12-21')).toBe(-1)
  })
})

describe('urgency', () => {
  const today = '2026-12-22'

  it('is red when the deadline has passed or 90 days or fewer remain', () => {
    expect(urgency('2026-12-21', today)).toBe('red')
    expect(urgency('2026-12-22', today)).toBe('red')
    expect(urgency('2027-03-22', today)).toBe('red')
  })

  it('is yellow when 91 to 180 days remain', () => {
    expect(urgency('2027-03-23', today)).toBe('yellow')
    expect(urgency('2027-06-20', today)).toBe('yellow')
  })

  it('is green when 181 or more days remain', () => {
    expect(urgency('2027-06-21', today)).toBe('green')
  })
})

describe('daysUntilDeadline', () => {
  it('returns a negative number once the deadline has passed', () => {
    expect(daysUntilDeadline('2026-12-21', '2026-12-22')).toBe(-1)
    expect(daysUntilDeadline('2026-12-22', '2026-12-22')).toBe(0)
  })
})

describe('progress', () => {
  it('returns zeros for an empty list', () => {
    expect(progress([])).toEqual({ completed: 0, total: 0, percent: 0 })
  })

  it('rounds the percent to a whole number', () => {
    const threeOfEight = [
      ...Array.from({ length: 3 }, () => makeRequirement('letter_1', 'complete')),
      ...Array.from({ length: 5 }, () => makeRequirement('letter_2', 'submitted')),
    ]
    expect(progress(threeOfEight)).toEqual({ completed: 3, total: 8, percent: 38 })
  })

  it('returns 100 percent when all are complete', () => {
    const allComplete = Array.from({ length: 8 }, () => makeRequirement('letter_1', 'complete'))
    expect(progress(allComplete)).toEqual({ completed: 8, total: 8, percent: 100 })
  })
})

describe('readyForCouncil', () => {
  const allKeys: Requirement['key'][] = [
    'project_plan',
    'project_report',
    'letter_1',
    'letter_2',
    'letter_3',
    'letter_4',
    'statement_of_ambition',
    'rank_application',
  ]

  it('is true only when all 8 keys are complete', () => {
    const complete = allKeys.map((key) => makeRequirement(key, 'complete'))
    expect(readyForCouncil(complete)).toBe(true)
  })

  it('is false for an empty list or 7 of 8 complete', () => {
    expect(readyForCouncil([])).toBe(false)
    const sevenOfEight = allKeys.slice(0, 7).map((key) => makeRequirement(key, 'complete'))
    expect(readyForCouncil(sevenOfEight)).toBe(false)
  })

  it('is false when a key is missing entirely', () => {
    const missingLetterFour = allKeys
      .filter((key) => key !== 'letter_4')
      .map((key) => makeRequirement(key, 'complete'))
    expect(readyForCouncil(missingLetterFour)).toBe(false)
  })
})

describe('needsAttention', () => {
  it('returns only the items needing correction, in original order', () => {
    const list = [
      makeRequirement('project_plan', 'needs_correction'),
      makeRequirement('project_report', 'complete'),
      makeRequirement('letter_1', 'needs_correction'),
    ]
    const result = needsAttention(list)
    expect(result.map((item) => item.key)).toEqual(['project_plan', 'letter_1'])
  })

  it('returns an empty list when nothing needs correction', () => {
    expect(needsAttention([makeRequirement('project_plan', 'complete')])).toEqual([])
  })
})

describe('getNextStage', () => {
  it('returns the next stage in order', () => {
    expect(getNextStage('collecting_documents')).toBe('submitted_to_council')
    expect(getNextStage('bor_passed')).toBe('final_sent_to_council')
  })

  it('returns null when already done', () => {
    expect(getNextStage('done')).toBeNull()
  })
})

describe('canTransition', () => {
  it('allows only the very next stage', () => {
    expect(canTransition('collecting_documents', 'submitted_to_council')).toBe(true)
  })

  it('rejects skipping a stage, going back, and staying put', () => {
    expect(canTransition('collecting_documents', 'council_approved')).toBe(false)
    expect(canTransition('submitted_to_council', 'collecting_documents')).toBe(false)
    expect(canTransition('submitted_to_council', 'submitted_to_council')).toBe(false)
  })

  it('requires all requirements complete before submitting to council', () => {
    expect(canTransition('collecting_documents', 'submitted_to_council', false, false)).toBe(false)
    expect(canTransition('collecting_documents', 'submitted_to_council', false, true)).toBe(true)
  })

  it('allows any different stage with an admin override', () => {
    expect(canTransition('collecting_documents', 'bor_passed', true)).toBe(true)
    expect(canTransition('submitted_to_council', 'collecting_documents', true)).toBe(true)
    expect(canTransition('submitted_to_council', 'submitted_to_council', true)).toBe(false)
  })
})