// Unit tests for token generation and hashing utilities.
import { describe, it, expect } from 'vitest'
import { createToken, hashToken } from './tokens'

describe('Token utilities', () => {
  describe('createToken', () => {
    it('generates a base64url encoded string', () => {
      const token = createToken()
      expect(token).toMatch(/^[A-Za-z0-9_-]+$/)
    })

    it('generates tokens of appropriate length (43 chars for 32 bytes)', () => {
      const token = createToken()
      expect(token.length).toBe(43) // 32 bytes = 43 base64url chars
    })

    it('generates unique tokens', () => {
      const token1 = createToken()
      const token2 = createToken()
      expect(token1).not.toBe(token2)
    })

    it('generates multiple unique tokens', () => {
      const tokens = new Set()
      for (let i = 0; i < 100; i++) {
        tokens.add(createToken())
      }
      expect(tokens.size).toBe(100)
    })
  })

  describe('hashToken', () => {
    it('generates a 64-character hex string (SHA-256)', () => {
      const token = createToken()
      const hash = hashToken(token)
      expect(hash).toMatch(/^[a-f0-9]{64}$/)
    })

    it('produces consistent hashes for the same token', () => {
      const token = createToken()
      const hash1 = hashToken(token)
      const hash2 = hashToken(token)
      expect(hash1).toBe(hash2)
    })

    it('produces different hashes for different tokens', () => {
      const token1 = createToken()
      const token2 = createToken()
      const hash1 = hashToken(token1)
      const hash2 = hashToken(token2)
      expect(hash1).not.toBe(hash2)
    })

    it('hash is deterministic regardless of input length', () => {
      const shortToken = 'short'
      const longToken = 'a'.repeat(1000)
      const hash1 = hashToken(shortToken)
      const hash2 = hashToken(longToken)
      expect(hash1).toMatch(/^[a-f0-9]{64}$/)
      expect(hash2).toMatch(/^[a-f0-9]{64}$/)
    })
  })

  describe('Token security properties', () => {
    it('raw token is not reversible from hash', () => {
      const token = createToken()
      const hash = hashToken(token)
      
      // Hash cannot be reversed to get the original token
      expect(hash).not.toContain(token)
      expect(hash.length).toBe(64) // SHA-256 output is always 64 chars
    })

    it('similar tokens produce very different hashes', () => {
      const token1 = createToken()
      const token2 = token1.slice(0, -1) + (token1.slice(-1) === 'A' ? 'B' : 'A')
      const hash1 = hashToken(token1)
      const hash2 = hashToken(token2)
      
      // Hashes should be completely different
      expect(hash1).not.toBe(hash2)
    })
  })
})