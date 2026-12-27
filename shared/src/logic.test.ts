// Unit tests for business logic functions. Tests pure logic without Firebase dependencies.
import { describe, it, expect } from 'vitest'
import {
  eagleDeadline,
  calculateProgress,
  needsAttention,
  isReadyForCouncil,
  getNextStage,
  canAdvanceStage,
  calculateUrgency,
} from './logic'
import type { Requirement } from './types'
import { REQUIREMENT_KEYS } from './constants'

describe('eagleDeadline', () => {
  it('calculates 18th birthday for normal date', () => {
    expect(eagleDeadline('2005-03-15')).toBe('2023-03-15')
    expect(eagleDeadline('2000-12-31')).toBe('2018-12-31')
  })

  it('handles leap day birthday (Feb 29)', () => {
    expect(eagleDeadline('2000-02-29')).toBe('2018-02-28')
    expect(eagleDeadline('2004-02-29')).toBe('2022-02-28')
  })

  it('handles year boundaries', () => {
    expect(eagleDeadline('1999-12-31')).toBe('2017-12-31')
    expect(eagleDeadline('2001-01-01')).toBe('2019-01-01')
  })
})

describe('calculateProgress', () => {
  it('returns 0% when no requirements are complete', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key) => {
      requirements[key] = { key, status: 'not_submitted' }
    })

    const result = calculateProgress(requirements)
    expect(result).toEqual({ completed: 0, total: 8, percent: 0 })
  })

  it('returns 100% when all requirements are complete', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key) => {
      requirements[key] = { key, status: 'complete' }
    })

    const result = calculateProgress(requirements)
    expect(result).toEqual({ completed: 8, total: 8, percent: 100 })
  })

  it('returns 50% when half requirements are complete', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key, index) => {
      requirements[key] = {
        key,
        status: index < 4 ? 'complete' : 'not_submitted',
      }
    })

    const result = calculateProgress(requirements)
    expect(result).toEqual({ completed: 4, total: 8, percent: 50 })
  })
})

describe('needsAttention', () => {
  it('returns empty list when no requirements need correction', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key) => {
      requirements[key] = { key, status: 'complete' }
    })

    const result = needsAttention(requirements)
    expect(result).toEqual([])
  })

  it('returns list of requirements with needs_correction status', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key, index) => {
      requirements[key] = {
        key,
        status: index === 0 || index === 3 ? 'needs_correction' : 'complete',
      }
    })

    const result = needsAttention(requirements)
    expect(result).toHaveLength(2)
    expect(result[0].key).toBe('project_plan')
    expect(result[1].key).toBe('letter_2')
  })
})

describe('isReadyForCouncil', () => {
  it('returns false when not all requirements are complete', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key, index) => {
      requirements[key] = {
        key,
        status: index === 0 ? 'not_submitted' : 'complete',
      }
    })

    expect(isReadyForCouncil(requirements)).toBe(false)
  })

  it('returns true when all requirements are complete', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key) => {
      requirements[key] = { key, status: 'complete' }
    })

    expect(isReadyForCouncil(requirements)).toBe(true)
  })
})

describe('getNextStage', () => {
  it('returns the next stage in order', () => {
    expect(getNextStage('collecting_documents')).toBe('submitted_to_council')
    expect(getNextStage('submitted_to_council')).toBe('council_approved')
    expect(getNextStage('bor_passed')).toBe('final_sent_to_council')
  })

  it('returns null when already at final stage', () => {
    expect(getNextStage('done')).toBe(null)
  })
})

describe('canAdvanceStage', () => {
  it('allows forward movement to next stage', () => {
    expect(canAdvanceStage('collecting_documents', 'submitted_to_council', true)).toBe(true)
    expect(canAdvanceStage('submitted_to_council', 'council_approved', true)).toBe(true)
  })

  it('prevents backward movement', () => {
    expect(canAdvanceStage('submitted_to_council', 'collecting_documents', true)).toBe(false)
  })

  it('prevents skipping stages', () => {
    expect(canAdvanceStage('collecting_documents', 'council_approved', true)).toBe(false)
  })

  it('requires readyForCouncil for submitted_to_council transition', () => {
    expect(canAdvanceStage('collecting_documents', 'submitted_to_council', false)).toBe(false)
    expect(canAdvanceStage('collecting_documents', 'submitted_to_council', true)).toBe(true)
  })
})

describe('calculateUrgency', () => {
  it('returns red when deadline has passed', () => {
    expect(calculateUrgency('2023-01-01', '2023-12-27')).toBe('red')
  })

  it('returns red when 90 days or fewer remain', () => {
    expect(calculateUrgency('2024-03-27', '2024-01-01')).toBe('red')
    expect(calculateUrgency('2024-03-27', '2024-01-27')).toBe('red')
  })

  it('returns yellow when 91-180 days remain', () => {
    expect(calculateUrgency('2024-06-27', '2024-01-01')).toBe('yellow')
    expect(calculateUrgency('2024-06-27', '2024-03-27')).toBe('yellow')
  })

  it('returns green when more than 180 days remain', () => {
    expect(calculateUrgency('2024-12-31', '2024-01-01')).toBe('green')
  })

  it('handles deadline today', () => {
    expect(calculateUrgency('2024-03-27', '2024-03-27')).toBe('red')
  })
})