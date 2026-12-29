// Script to set up test data for BOR Cloud Functions testing.
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import crypto from 'crypto'

// Initialize Firebase Admin SDK with emulator settings
initializeApp({
  projectId: 'eagle-coach-tracker',
})

// Configure to use emulator
const db = getFirestore()
db.settings({ host: 'localhost:8080', ssl: false })

/**
 * Generate a random token and its hash.
 */
function generateToken() {
  const token = crypto.randomBytes(32).toString('base64url')
  const hash = crypto.createHash('sha256').update(token).digest('hex')
  return { token, hash }
}

/**
 * Create test coach, unit, scout, and BOR token.
 */
async function createTestData() {
  console.log('🚀 Setting up test data for BOR functions...\n')
  
  // Create test coach
  const coachId = 'test-coach-1'
  await db.collection('coaches').doc(coachId).set({
    email: 'test-coach@example.com',
    displayName: 'Test Coach',
    coachRole: 'district_eagle_coach',
  })
  console.log(`✅ Created coach: ${coachId}`)
  
  // Create test unit
  const unitId = 'test-unit-1'
  await db.collection('units').doc(unitId).set({
    troopNumber: '123',
    coachId,
  })
  console.log(`✅ Created unit: ${unitId} (Troop 123)`)
  
  // Create test scout at council_approved stage
  const scoutId = 'test-scout-1'
  await db.collection('scouts').doc(scoutId).set({
    firstName: 'John',
    lastName: 'Smith',
    unitId,
    coachId,
    stage: 'council_approved',
    stageDates: {},
  })
  console.log(`✅ Created scout: ${scoutId} (John S., stage: council_approved)`)
  
  // Generate BOR token
  const { token, hash } = generateToken()
  
  // Store token hash in accessTokens
  await db.collection('accessTokens').doc(hash).set({
    type: 'bor',
    targetId: scoutId,
    coachId,
    createdAt: new Date().toISOString(),
    revokedAt: null,
  })
  console.log(`✅ Created BOR token for scout: ${scoutId}`)
  console.log(`\n🔑 BOR TOKEN (save this for testing):`)
  console.log(`   ${token}`)
  console.log(`\n📝 Token hash (document ID): ${hash}`)
  
  // Create second scout for testing wrong stage error
  const scout2Id = 'test-scout-2'
  await db.collection('scouts').doc(scout2Id).set({
    firstName: 'Jane',
    lastName: 'Doe',
    unitId,
    coachId,
    stage: 'collecting_documents',
    stageDates: {},
  })
  console.log(`✅ Created scout: ${scout2Id} (Jane D., stage: collecting_documents)`)
  
  // Generate token for second scout
  const { token: token2, hash: hash2 } = generateToken()
  await db.collection('accessTokens').doc(hash2).set({
    type: 'bor',
    targetId: scout2Id,
    coachId,
    createdAt: new Date().toISOString(),
    revokedAt: null,
  })
  console.log(`✅ Created BOR token for scout: ${scout2Id}`)
  console.log(`\n🔑 BOR TOKEN for scout not ready (save this for testing):`)
  console.log(`   ${token2}`)
  console.log(`\n📝 Token hash (document ID): ${hash2}`)
  
  // Create a scout token to test token type validation
  const { token: scoutToken, hash: scoutTokenHash } = generateToken()
  await db.collection('accessTokens').doc(scoutTokenHash).set({
    type: 'scout',
    targetId: scoutId,
    coachId,
    createdAt: new Date().toISOString(),
    revokedAt: null,
  })
  console.log(`✅ Created scout token (for testing wrong token type)`)
  console.log(`\n🔑 Scout token (save this for testing):`)
  console.log(`   ${scoutToken}`)
  console.log(`\n📝 Token hash (document ID): ${scoutTokenHash}`)
  
  console.log('\n' + '='.repeat(60))
  console.log('✅ Test data setup complete!\n')
  console.log('📋 Summary:')
  console.log(`   Coach ID: ${coachId}`)
  console.log(`   Unit ID: ${unitId}`)
  console.log(`   Scout ID (ready): ${scoutId}`)
  console.log(`   Scout ID (not ready): ${scout2Id}`)
  console.log('\n🔑 BOR Tokens:')
  console.log(`   Scout ready for BOR: ${token}`)
  console.log(`   Scout not ready: ${token2}`)
  console.log(`   Scout token (wrong type): ${scoutToken}`)
  
  // Save tokens to JSON file for test script to use
  const fs = await import('fs')
  const tokensData = {
    validBor: token,
    notReadyBor: token2,
    scoutToken: scoutToken,
  }
  fs.writeFileSync('test-tokens.json', JSON.stringify(tokensData, null, 2))
  console.log('\n💾 Tokens saved to test-tokens.json')
  console.log('\n🧪 Testing commands:')
  console.log(`\n1. Test getBorForm (valid token):`)
  console.log(`   curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/getBorForm \\`)
  console.log(`     -H "Content-Type: application/json" \\`)
  console.log(`     -d '{"data": {"token": "${token}"}}'`)
  
  console.log(`\n2. Test submitBor (valid token):`)
  console.log(`   curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \\`)
  console.log(`     -H "Content-Type: application/json" \\`)
  console.log(`     -d '{`)
  console.log(`       "data": {`)
  console.log(`         "token": "${token}",`)
  console.log(`         "data": {`)
  console.log(`           "date": "2026-12-30",`)
  console.log(`           "time": "14:00",`)
  console.log(`           "location": "Scout Office, 123 Main St",`)
  console.log(`           "attendees": [`)
  console.log(`             {"name": "John Smith", "email": "john@example.com"},`)
  console.log(`             {"name": "Jane Doe", "email": "jane@example.com"}`)
  console.log(`           ],`)
  console.log(`           "outcome": "pending"`)
  console.log(`         }`)
  console.log(`       }`)
  console.log(`     }'`)
  
  console.log(`\n3. Test submitBor (scout not ready):`)
  console.log(`   curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \\`)
  console.log(`     -H "Content-Type: application/json" \\`)
  console.log(`     -d '{`)
  console.log(`       "data": {`)
  console.log(`         "token": "${token2}",`)
  console.log(`         "data": {`)
  console.log(`           "date": "2026-12-30",`)
  console.log(`           "time": "14:00",`)
  console.log(`           "location": "Scout Office",`)
  console.log(`           "attendees": [{"name": "Jane Doe", "email": "jane@example.com"}],`)
  console.log(`           "outcome": "pending"`)
  console.log(`         }`)
  console.log(`       }`)
  console.log(`     }'`)
  
  console.log(`\n4. Test submitBor (wrong token type):`)
  console.log(`   curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \\`)
  console.log(`     -H "Content-Type: application/json" \\`)
  console.log(`     -d '{`)
  console.log(`       "data": {`)
  console.log(`         "token": "${scoutToken}",`)
  console.log(`         "data": {`)
  console.log(`           "date": "2026-12-30",`)
  console.log(`           "time": "14:00",`)
  console.log(`           "location": "Scout Office",`)
  console.log(`           "attendees": [{"name": "John Smith", "email": "john@example.com"}],`)
  console.log(`           "outcome": "pending"`)
  console.log(`         }`)
  console.log(`       }`)
  console.log(`     }'`)
  
  console.log('\n' + '='.repeat(60))
  console.log('\n🌐 Firestore Emulator UI: http://localhost:4000/firestore')
  console.log('📊 Check these collections after testing:')
  console.log('   - coaches/test-coach-1')
  console.log('   - units/test-unit-1')
  console.log('   - scouts/test-scout-1')
  console.log('   - scouts/test-scout-2')
  console.log('   - accessTokens (token hashes)')
  console.log('   - scouts/test-scout-1/bor/current (after submission)')
  console.log('   - scouts/test-scout-1/activity (after submission)')
  console.log('   - borSubmissions (after submission)')
  console.log('\n')
}

/**
 * Clean up test data.
 */
async function cleanupTestData() {
  console.log('🧹 Cleaning up test data...\n')
  
  const coachId = 'test-coach-1'
  const unitId = 'test-unit-1'
  const scoutId = 'test-scout-1'
  const scout2Id = 'test-scout-2'
  
  // Delete coach
  await db.collection('coaches').doc(coachId).delete()
  console.log(`✅ Deleted coach: ${coachId}`)
  
  // Delete unit
  await db.collection('units').doc(unitId).delete()
  console.log(`✅ Deleted unit: ${unitId}`)
  
  // Delete scouts
  await db.collection('scouts').doc(scoutId).delete()
  console.log(`✅ Deleted scout: ${scoutId}`)
  await db.collection('scouts').doc(scout2Id).delete()
  console.log(`✅ Deleted scout: ${scout2Id}`)
  
  // Delete all access tokens for these scouts
  const tokenSnapshot = await db.collection('accessTokens')
    .where('coachId', '==', coachId)
    .get()
  
  const batch = db.batch()
  tokenSnapshot.docs.forEach(doc => {
    batch.delete(doc.ref)
  })
  await batch.commit()
  console.log(`✅ Deleted ${tokenSnapshot.size} access tokens`)
  
  // Delete BOR submissions
  const submissionSnapshot = await db.collection('borSubmissions').get()
  const submissionBatch = db.batch()
  submissionSnapshot.docs.forEach(doc => {
    submissionBatch.delete(doc.ref)
  })
  await submissionBatch.commit()
  console.log(`✅ Deleted ${submissionSnapshot.size} BOR submissions`)
  
  console.log('\n✅ Cleanup complete!\n')
}

// Parse command line arguments
const args = process.argv.slice(2)
const command = args[0] || 'setup'

if (command === 'setup') {
  createTestData()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('❌ Error setting up test data:', error)
      process.exit(1)
    })
} else if (command === 'cleanup') {
  cleanupTestData()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('❌ Error cleaning up test data:', error)
      process.exit(1)
    })
} else {
  console.log('Usage:')
  console.log('  npm run setup-test-data          # Set up test data')
  console.log('  npm run cleanup-test-data        # Clean up test data')
  console.log('\nExample:')
  console.log('  node scripts/setup-test-data.ts setup')
  console.log('  node scripts/setup-test-data.ts cleanup')
}