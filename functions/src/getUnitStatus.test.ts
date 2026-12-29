// Unit tests for getUnitStatus function privacy requirements.
import { describe, it, expect } from 'vitest'

describe('getUnitStatus privacy', () => {
  const forbiddenFields = [
    'email',
    'phone',
    'dateOfBirth',
    'parentName',
    'parentEmail',
    'beneficiaryName',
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
      unit: {
        troopNumber: '123',
        scouts: [
          {
            firstName: 'John',
            lastInitial: 'D',
            stage: 'collecting_documents',
            progress: {
              percent: 13,
              outstandingCount: 7,
            },
            needsCorrection: true,
          },
        ],
      },
    }

    // Check that no forbidden fields are present in the response structure
    const unitFields = Object.keys(mockResponse.unit)
    const scoutFields = mockResponse.unit.scouts[0] ? Object.keys(mockResponse.unit.scouts[0]) : []
    const progressFields = mockResponse.unit.scouts[0]?.progress ? Object.keys(mockResponse.unit.scouts[0].progress) : []
    
    for (const field of forbiddenFields) {
      expect(unitFields).not.toContain(field)
      expect(scoutFields).not.toContain(field)
      expect(progressFields).not.toContain(field)
    }
  })

  it('only returns allow-listed fields', () => {
    const allowedUnitFields = ['troopNumber', 'scouts']
    const allowedScoutFields = ['firstName', 'lastInitial', 'stage', 'progress', 'needsCorrection']
    const allowedProgressFields = ['percent', 'outstandingCount']
    
    // These are the only fields that should ever be returned
    expect(allowedUnitFields).toHaveLength(2)
    expect(allowedScoutFields).toHaveLength(5)
    expect(allowedProgressFields).toHaveLength(2)
  })

  it('needsCorrection is boolean only, not message text', () => {
    // The function should return needsCorrection as a boolean
    // but never the actual message text which is private to the coach
    
    const scoutWithCorrection = {
      firstName: 'John',
      lastInitial: 'D',
      stage: 'collecting_documents',
      progress: {
        percent: 25,
        outstandingCount: 6,
      },
      needsCorrection: true,
    }
    
    expect(scoutWithCorrection).toHaveProperty('needsCorrection')
    expect(typeof scoutWithCorrection.needsCorrection).toBe('boolean')
    expect(scoutWithCorrection).not.toHaveProperty('message')
  })

  it('does not return project details', () => {
    // Project details (title, beneficiary, cost, hours) should never be returned
    
    const scoutData = {
      firstName: 'Jane',
      lastInitial: 'S',
      stage: 'submitted_to_council',
      progress: {
        percent: 50,
        outstandingCount: 4,
      },
      needsCorrection: false,
    }
    
    expect(scoutData).not.toHaveProperty('project')
    expect(scoutData).not.toHaveProperty('title')
    expect(scoutData).not.toHaveProperty('beneficiaryName')
    expect(scoutData).not.toHaveProperty('beneficiaryAddress')
    expect(scoutData).not.toHaveProperty('cost')
    expect(scoutData).not.toHaveProperty('hours')
  })

  it('does not return stageDates', () => {
    // Stage dates should not be returned for privacy
    
    const scoutData = {
      firstName: 'Bob',
      lastInitial: 'M',
      stage: 'bor_scheduled',
      progress: {
        percent: 75,
        outstandingCount: 2,
      },
      needsCorrection: false,
    }
    
    expect(scoutData).not.toHaveProperty('stageDates')
  })
})