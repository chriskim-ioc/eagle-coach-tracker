// Formatters: pure functions for formatting data for PDF generation.

// Formats a date string (YYYY-MM-DD) to a readable format.
export function formatDate(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00Z')
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

// Formats a number as currency (e.g., 1234.5 -> "$1,234.50").
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

// Formats a phone number (e.g., "5551234567" -> "(555) 123-4567").
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length !== 10) {
    return phone // Return original if not 10 digits
  }
  return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
}

// Combines first and last name into full name.
export function formatFullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`
}