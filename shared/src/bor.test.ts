// Tests for BOR data validation and schemas.
import { describe, it, expect } from 'vitest'
import { borDataSchema, validateNoHtml, validateBorData, type BorData } from './bor'

describe('BOR Data Validation', () => {
  describe('borDataSchema', () => {
    it('validates correct BOR data', () => {
      const validData: BorData = {
        date: '2026-12-30',
        time: '14:00',
        location: 'Scout Office, 123 Main St',
        attendees: [
          { name: 'John Smith', email: 'john@example.com' },
          { name: 'Jane Doe', email: 'jane@example.com' }
        ],
        outcome: 'pending'
      }
      
      expect(() => borDataSchema.parse(validData)).not.toThrow()
    })

    it('rejects missing required fields', () => {
      const invalidData = {
        date: '2026-12-30',
        // missing time, location, attendees, outcome
      }
      
      expect(() => borDataSchema.parse(invalidData)).toThrow()
    })

    it('rejects empty attendees array', () => {
      const invalidData = {
        date: '2026-12-30',
        time: '14:00',
        location: 'Scout Office',
        attendees: [],
        outcome: 'pending'
      }
      
      expect(() => borDataSchema.parse(invalidData)).toThrow()
    })

    it('rejects more than 12 attendees', () => {
      const attendees = Array.from({ length: 13 }, (_, i) => ({
        name: `Person ${i}`,
        email: `person${i}@example.com`
      }))
      
      const invalidData = {
        date: '2026-12-30',
        time: '14:00',
        location: 'Scout Office',
        attendees,
        outcome: 'pending'
      }
      
      expect(() => borDataSchema.parse(invalidData)).toThrow()
    })

    it('rejects invalid email addresses', () => {
      const invalidData = {
        date: '2026-12-30',
        time: '14:00',
        location: 'Scout Office',
        attendees: [
          { name: 'John Smith', email: 'invalid-email' }
        ],
        outcome: 'pending'
      }
      
      expect(() => borDataSchema.parse(invalidData)).toThrow()
    })

    it('rejects name that is too long', () => {
      const longName = 'a'.repeat(101)
      const invalidData = {
        date: '2026-12-30',
        time: '14:00',
        location: 'Scout Office',
        attendees: [
          { name: longName, email: 'john@example.com' }
        ],
        outcome: 'pending'
      }
      
      expect(() => borDataSchema.parse(invalidData)).toThrow()
    })

    it('rejects location that is too long', () => {
      const longLocation = 'a'.repeat(201)
      const invalidData = {
        date: '2026-12-30',
        time: '14:00',
        location: longLocation,
        attendees: [
          { name: 'John Smith', email: 'john@example.com' }
        ],
        outcome: 'pending'
      }
      
      expect(() => borDataSchema.parse(invalidData)).toThrow()
    })
  })

  describe('validateNoHtml', () => {
    it('allows text without HTML', () => {
      expect(validateNoHtml('Normal text')).toBe('Normal text')
    })

    it('rejects text with HTML tags', () => {
      expect(() => validateNoHtml('<script>alert("xss")</script>')).toThrow()
      expect(() => validateNoHtml('<b>bold text</b>')).toThrow()
      expect(() => validateNoHtml('<div>content</div>')).toThrow()
    })

    it('allows text with angle brackets that are not tags', () => {
      expect(validateNoHtml('5 < 10')).toBe('5 < 10')
      expect(validateNoHtml('Compare a > b')).toBe('Compare a > b')
    })
  })

  describe('validateBorData', () => {
    it('validates correct data and checks for HTML', () => {
      const validData = {
        date: '2026-12-30',
        time: '14:00',
        location: 'Scout Office',
        attendees: [
          { name: 'John Smith', email: 'john@example.com' }
        ],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(validData)).not.toThrow()
    })

    it('rejects HTML in location', () => {
      const dataWithHtml = {
        date: '2026-12-30',
        time: '14:00',
        location: '<script>alert("xss")</script>',
        attendees: [
          { name: 'John Smith', email: 'john@example.com' }
        ],
        outcome: 'pending' as const
      }
      
      expect(() => validateBorData(dataWithHtml)).toThrow()
    })

    it('rejects HTML in attendee names', () => {
      const dataWithHtml = {
        date: '2026-12-30',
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
  })
})