// Integration tests for BOR functionality using shared validation.
import { describe, it, expect } from 'vitest'
import { validateBorData, borDataSchema } from './shared/bor'

describe('BOR Integration Tests', () => {
  describe('BOR Data Validation', () => {
    it('validates complete BOR data', () => {
      const validData = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office, 123 Main St',
        attendees: [
          { name: 'John Smith', email: 'john@example.com' },
          { name: 'Jane Doe', email: 'jane@example.com' }
        ],
        outcome: 'pending' as const
      }
      
      const result = validateBorData(validData)
      
      expect(result).toEqual(validData)
    })

    it('rejects missing required fields', () => {
      const invalidData = {
        date: '2027-01-15',
        // missing time, location, attendees, outcome
      }
      
      expect(() => validateBorData(invalidData)).toThrow()
    })

    it('rejects empty attendees array', () => {
      const invalidData = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees: [],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(invalidData)).toThrow()
    })

    it('rejects more than 12 attendees', () => {
      const attendees = Array.from({ length: 13 }, (_, i) => ({
        name: `Person ${i}`,
        email: `person${i}@example.com`
      }))
      
      const invalidData = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees,
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(invalidData)).toThrow()
    })

    it('rejects invalid email addresses', () => {
      const invalidData = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees: [
          { name: 'John Smith', email: 'invalid-email' }
        ],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(invalidData)).toThrow()
    })

    it('rejects name that is too long', () => {
      const longName = 'a'.repeat(101)
      const invalidData = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees: [
          { name: longName, email: 'john@example.com' }
        ],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(invalidData)).toThrow()
    })

    it('rejects location that is too long', () => {
      const longLocation = 'a'.repeat(201)
      const invalidData = {
        date: '2027-01-15',
        time: '14:00',
        location: longLocation,
        attendees: [
          { name: 'John Smith', email: 'john@example.com' }
        ],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(invalidData)).toThrow()
    })

    it('rejects HTML tags in location', () => {
      const dataWithHtml = {
        date: '2027-01-15',
        time: '14:00',
        location: '<script>alert("xss")</script>',
        attendees: [
          { name: 'John Smith', email: 'john@example.com' }
        ],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(dataWithHtml)).toThrow()
    })

    it('rejects HTML tags in attendee names', () => {
      const dataWithHtml = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees: [
          { name: '<b>John</b> Smith', email: 'john@example.com' }
        ],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(dataWithHtml)).toThrow()
    })

    it('rejects past dates', () => {
      const pastDate = {
        date: '2020-01-01',
        time: '14:00',
        location: 'Scout Office',
        attendees: [
          { name: 'John Smith', email: 'john@example.com' }
        ],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(pastDate)).toThrow()
    })

    it('accepts today or future dates', () => {
      const today = new Date().toISOString().split('T')[0]
      const futureDate = '2027-06-15'
      
      const todayData = {
        date: today,
        time: '14:00',
        location: 'Scout Office',
        attendees: [{ name: 'John Smith', email: 'john@example.com' }],
        outcome: 'pending' as const
      }
      
      const futureData = {
        date: futureDate,
        time: '14:00',
        location: 'Scout Office',
        attendees: [{ name: 'John Smith', email: 'john@example.com' }],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(todayData)).not.toThrow()
      expect(() => validateBorData(futureData)).not.toThrow()
    })

    it('validates all outcome values', () => {
      const outcomes = ['pending', 'passed', 'not_passed'] as const
      
      outcomes.forEach(outcome => {
        const data = {
          date: '2027-01-15',
          time: '14:00',
          location: 'Scout Office',
          attendees: [{ name: 'John Smith', email: 'john@example.com' }],
          outcome
        }
        
        expect(() => validateBorData(data)).not.toThrow()
      })
    })

    it('rejects invalid outcome values', () => {
      const invalidData = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees: [{ name: 'John Smith', email: 'john@example.com' }],
        outcome: 'invalid'
      }
      
      expect(() => validateBorData(invalidData)).toThrow()
    })
  })

  describe('Schema Validation', () => {
    it('borDataSchema validates correctly', () => {
      const validData = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees: [{ name: 'John Smith', email: 'john@example.com' }],
        outcome: 'pending'
      }
      
      expect(() => borDataSchema.parse(validData)).not.toThrow()
    })

    it('borDataSchema rejects invalid data', () => {
      const invalidData = {
        date: '2027-01-15',
        time: '', // Empty time is invalid
        location: 'Scout Office',
        attendees: [{ name: 'John Smith', email: 'john@example.com' }],
        outcome: 'pending'
      }
      
      expect(() => borDataSchema.parse(invalidData)).toThrow()
    })
  })

  describe('Edge Cases', () => {
    it('handles single attendee', () => {
      const data = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees: [{ name: 'John Smith', email: 'john@example.com' }],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(data)).not.toThrow()
    })

    it('handles maximum attendees (12)', () => {
      const attendees = Array.from({ length: 12 }, (_, i) => ({
        name: `Person ${i}`,
        email: `person${i}@example.com`
      }))
      
      const data = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office',
        attendees,
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(data)).not.toThrow()
    })

    it('handles special characters in location', () => {
      const data = {
        date: '2027-01-15',
        time: '14:00',
        location: 'Scout Office - Room #5 (Building A)',
        attendees: [{ name: 'John Smith', email: 'john@example.com' }],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(data)).not.toThrow()
    })

    it('handles various time formats', () => {
      const times = ['14:00', '2:30 PM', '14:30', '09:00']
      
      times.forEach(time => {
        const data = {
          date: '2027-01-15',
          time,
          location: 'Scout Office',
          attendees: [{ name: 'John Smith', email: 'john@example.com' }],
          outcome: 'pending' as const
        }
        
        expect(() => validateBorData(data)).not.toThrow()
      })
    })
  })
})