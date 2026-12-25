// Token generation and hashing utilities for secure access links.
import { randomBytes } from 'crypto'
import { createHash } from 'crypto'

/**
 * Generate a secure random token (32 bytes, base64url encoded).
 * This is the raw token that will be shared with users.
 */
export function createToken(): string {
  return randomBytes(32).toString('base64url')
}

/**
 * Hash a token using SHA-256. This hash is stored in Firestore.
 * Never store the raw token - only the hash.
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}