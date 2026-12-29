// Diagnostic script to test unit link functionality
import { createToken, hashToken } from '../functions/src/tokens'

console.log('=== Unit Link Diagnostic ===\n')

// Generate a test token
const testToken = createToken()
const testHash = hashToken(testToken)

console.log('Test token:', testToken)
console.log('Test hash:', testHash)
console.log('\nToken length:', testToken.length)
console.log('Hash length:', testHash.length)

// Check if token is valid base64url
const isValidBase64Url = /^[A-Za-z0-9_-]+$/.test(testToken)
console.log('Valid base64url:', isValidBase64Url)

// Simulate what happens when we hash a token from the URL
console.log('\n=== Testing token from URL ===')
const urlToken = testToken // This would be the token from the URL
const urlHash = hashToken(urlToken)
console.log('URL token hash matches:', urlHash === testHash)

console.log('\n=== Common Issues ===')
console.log('1. Token must be exactly 43 characters (base64url encoded 32 bytes)')
console.log('2. Token must not have any whitespace or newlines')
console.log('3. Token hash must match exactly in Firestore accessTokens collection')
console.log('4. Token type must be "unit" and revokedAt must be null')