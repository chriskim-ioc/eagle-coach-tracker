// Unit tests for business logic functions. Tests pure logic without Firebase dependencies.
import { describe, it, expect } from 'vitest'
import { calculateProgress, needsAttention, isReadyForCouncil, getNextStage, canAdvanceStage } from './logic'
import type { Requirement } from './types'
import { REQUIREMENT_KEYS } from './constants'

describe('calculateProgress', () => {
  it('returns 0 when no requirements are complete', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key) => {
      requirements[key] = { key, status: 'not_submitted' }
    })

    expect(calculateProgress(requirements)).toBe(0)
  })

  it('returns 100 when all requirements are complete', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key) => {
      requirements[key] = { key, status: 'complete' }
    })

    expect(calculateProgress(requirements)).toBe(100)
  })

  it('returns 50 when half requirements are complete', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key, index) => {
      requirements[key] = {
        key,
        status: index < 4 ? 'complete' : 'not_submitted',
      }
    })

    expect(calculateProgress(requirements)).toBe(50)
  })
})

describe('needsAttention', () => {
  it('returns false when no requirements need correction', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key) => {
      requirements[key] = { key, status: 'complete' }
    })

    expect(needsAttention(requirements)).toBe(false)
  })

  it('returns true when one requirement needs correction', () => {
    const requirements: Record<string, Requirement> = {}
    REQUIREMENT_KEYS.forEach((key, index) => {
      requirements[key] = {
        key,
        status: index === 0 ? 'needs_correction' : 'complete',
      }
    })

    expect(needsAttention(requirements)).toBe(true)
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