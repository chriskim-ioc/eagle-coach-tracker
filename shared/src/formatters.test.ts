// Tests for formatters used in PDF generation.
import { describe, it, expect } from 'vitest'
import { formatDate, formatCurrency, formatPhoneNumber, formatFullName } from './formatters'

describe('formatDate', () => {
  it('formats YYYY-MM-DD to readable format', () => {
    expect(formatDate('2025-12-30')).toBe('December 30, 2025')
  })

  it('handles different months and years', () => {
    expect(formatDate('2024-01-15')).toBe('January 15, 2024')
    expect(formatDate('2025-06-01')).toBe('June 1, 2025')
  })

  it('handles single digit days', () => {
    expect(formatDate('2025-03-05')).toBe('March 5, 2025')
  })
})

describe('formatCurrency', () => {
  it('formats whole numbers', () => {
    expect(formatCurrency(1000)).toBe('$1,000.00')
  })

  it('formats decimal numbers', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50')
  })

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00')
  })

  it('formats large numbers', () => {
    expect(formatCurrency(1000000)).toBe('$1,000,000.00')
  })

  it('formats small decimals', () => {
    expect(formatCurrency(0.99)).toBe('$0.99')
  })
})

describe('formatPhoneNumber', () => {
  it('formats 10-digit phone numbers', () => {
    expect(formatPhoneNumber('5551234567')).toBe('(555) 123-4567')
  })

  it('handles phone numbers with dashes', () => {
    expect(formatPhoneNumber('555-123-4567')).toBe('(555) 123-4567')
  })

  it('handles phone numbers with parentheses', () => {
    expect(formatPhoneNumber('(555) 123-4567')).toBe('(555) 123-4567')
  })

  it('returns original if not 10 digits', () => {
    expect(formatPhoneNumber('555-123-456')).toBe('555-123-456')
    expect(formatPhoneNumber('abc')).toBe('abc')
  })
})

describe('formatFullName', () => {
  it('combines first and last name', () => {
    expect(formatFullName('John', 'Doe')).toBe('John Doe')
  })

  it('handles empty last name', () => {
    expect(formatFullName('John', '')).toBe('John ')
  })

  it('handles empty first name', () => {
    expect(formatFullName('', 'Doe')).toBe(' Doe')
  })

  it('handles both empty', () => {
    expect(formatFullName('', '')).toBe(' ')
  })
})