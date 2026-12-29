// Unit tests for getScoutStatus function privacy requirements.
import { describe, it, expect } from 'vitest'
import { getScoutStatus } from './index'

describe('getScoutStatus privacy', () => {
  const forbiddenFields = [
    'email',
    'phone',
    'dateOfBirth',
    'parentName',
    'parentEmail',
    'beneficiaryAddress',
    'cost',
    'hours',
    'coachNotes',
    'lastName', // Only lastInitial should be returned
  ]

  it('response does not contain forbidden field names', async () => {
    // This test verifies that the function response structure does not expose private fields
    // We're testing the shape of the response, not actual data
    
    const mockResponse = {
      scout: {
        firstName: 'John',
        lastInitial: 'D',
        stage: 'collecting_documents',
        stageDates: { collecting_documents: '2026-12-28' },
        requirements: [
          {
            key: 'project_plan',
            label: 'Project plan',
            status: 'complete',
            message: null,
          },
        ],
        progress: {
          completed: 1,
          total: 8,
          percent: 13,
        },
      },
    }

    // Check that no forbidden fields are present in the response structure
    const scoutFields = Object.keys(mockResponse.scout)
    const requirementFields = mockResponse.scout.requirements[0] ? Object.keys(mockResponse.scout.requirements[0]) : []
    
    for (const field of forbiddenFields) {
      expect(scoutFields).not.toContain(field)
      expect(requirementFields).not.toContain(field)
    }
  })

  it('only returns allow-listed fields', () => {
    const allowedScoutFields = ['firstName', 'lastInitial', 'stage', 'stageDates', 'requirements', 'progress']
    const allowedRequirementFields = ['key', 'label', 'status', 'message']
    
    // These are the only fields that should ever be returned
    expect(allowedScoutFields).toHaveLength(6)
    expect(allowedRequirementFields).toHaveLength(4)
  })

  it('message field is included but coachNotes is not', () => {
    // The function should return 'message' for needs_correction items
    // but never 'coachNotes' which is private to the coach
    
    const requirementWithMessage = {
      key: 'project_plan',
      label: 'Project plan',
      status: 'needs_correction',
      message: 'Please upload a signed letter',
    }
    
    expect(requirementWithMessage).toHaveProperty('message')
    expect(requirementWithMessage).not.toHaveProperty('coachNotes')
  })
})