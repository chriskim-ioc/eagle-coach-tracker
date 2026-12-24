// Firestore security rules tests. Run with: firebase emulators:exec --only firestore "npm test"
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { 
  initializeTestEnvironment, 
  assertSucceeds,
  assertFails 
} from '@firebase/rules-unit-testing'
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs, 
  writeBatch 
} from 'firebase/firestore'

describe('Firestore Security Rules', () => {
  let testEnv: ReturnType<typeof initializeTestEnvironment>

  beforeAll(async () => {
    // Read rules from file system
    const fs = await import('fs')
    const path = await import('path')
    const rulesPath = path.resolve(__dirname, '../../firestore.rules')
    const rules = fs.readFileSync(rulesPath, 'utf8')
    
    testEnv = await initializeTestEnvironment({
      projectId: 'eagle-coach-tracker',
      firestore: {
        host: '127.0.0.1',
        port: 8080,
        rules
      }
    })
  })

  afterAll(() => {
    testEnv.cleanup()
  })

  describe('Signed-out user', () => {
    it('cannot read coaches', async () => {
      const unauthorizedApp = testEnv.unauthenticatedContext()
      const db = unauthorizedApp.firestore()
      
      await assertFails(getDoc(doc(db, 'coaches', 'test-uid')))
    })

    it('cannot read units', async () => {
      const unauthorizedApp = testEnv.unauthenticatedContext()
      const db = unauthorizedApp.firestore()
      
      await assertFails(getDocs(collection(db, 'units')))
    })

    it('cannot read scouts', async () => {
      const unauthorizedApp = testEnv.unauthenticatedContext()
      const db = unauthorizedApp.firestore()
      
      await assertFails(getDocs(collection(db, 'scouts')))
    })
  })

  describe('Signed-in user without coach record', () => {
    it('can attempt to read their own coach record (but document doesn\'t exist)', async () => {
      // The rules allow reading if uid matches, but document doesn't exist
      // This test documents that the rule allows the attempt, even though doc doesn't exist
      const authContext = testEnv.authenticatedContext('unauthorized-uid')
      const db = authContext.firestore()
      
      const snapshot = await getDoc(doc(db, 'coaches', 'unauthorized-uid'))
      expect(snapshot.exists()).toBe(false)
    })

    it('cannot write units without coach record', async () => {
      const authContext = testEnv.authenticatedContext('unauthorized-uid')
      const db = authContext.firestore()
      
      // This should fail because coach record doesn't exist (checked in rules)
      await assertFails(setDoc(doc(db, 'units', 'test-unit'), {
        coachId: 'unauthorized-uid',
        troopNumber: '123'
      }))
    })
  })

  describe('Coach A', () => {
    const coachAUid = 'coach-a-uid'
    
    beforeAll(async () => {
      // Create coach record for coach A using security rules disabled
      await testEnv.withSecurityRulesDisabled(async (adminContext) => {
        const adminDb = adminContext.firestore()
        await setDoc(doc(adminDb, 'coaches', coachAUid), {
          name: 'Coach A',
          email: 'coach-a@example.com',
          role: 'coach',
          createdAt: new Date().toISOString(),
        })
      })
    })

    it('can read their own coach record', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertSucceeds(getDoc(doc(db, 'coaches', coachAUid)))
    })

    it('can create a scout with their own coachId', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertSucceeds(setDoc(doc(db, 'scouts', 'scout-1'), {
        coachId: coachAUid,
        name: 'Test Scout',
        stage: 'collecting_documents'
      }))
    })

    it('cannot create a scout with another coach\'s coachId', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertFails(setDoc(doc(db, 'scouts', 'scout-2'), {
        coachId: 'coach-b-uid',
        name: 'Test Scout',
        stage: 'collecting_documents'
      }))
    })

    it('can read their own scout', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertSucceeds(getDoc(doc(db, 'scouts', 'scout-1')))
    })

    it('can update their own scout', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertSucceeds(setDoc(doc(db, 'scouts', 'scout-1'), {
        coachId: coachAUid,
        name: 'Updated Scout',
        stage: 'submitted_to_council'
      }, { merge: true }))
    })

    it('cannot change scout coachId', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertFails(setDoc(doc(db, 'scouts', 'scout-1'), {
        coachId: 'coach-b-uid',
        name: 'Updated Scout',
        stage: 'submitted_to_council'
      }))
    })

    it('cannot read another coach\'s scout', async () => {
      // First create coach B and their scout
      await testEnv.withSecurityRulesDisabled(async (adminContext) => {
        const adminDb = adminContext.firestore()
        await setDoc(doc(adminDb, 'coaches', 'coach-b-uid'), {
          name: 'Coach B',
          email: 'coach-b@example.com',
          role: 'coach',
        })
        await setDoc(doc(adminDb, 'scouts', 'scout-b'), {
          coachId: 'coach-b-uid',
          name: 'Coach B Scout',
          stage: 'collecting_documents'
        })
      })
      
      // Coach A tries to read Coach B's scout
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertFails(getDoc(doc(db, 'scouts', 'scout-b')))
    })

    it('can create scout first, then add requirements', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      // Create scout first
      const scoutRef = doc(collection(db, 'scouts'))
      await assertSucceeds(setDoc(scoutRef, {
        coachId: coachAUid,
        name: 'Batch Scout',
        stage: 'collecting_documents'
      }))
      
      // Now add requirements (scout exists now)
      const requirementKeys = [
        'project_plan', 'project_report', 
        'letter_1', 'letter_2', 'letter_3', 'letter_4',
        'statement_of_ambition', 'rank_application'
      ]
      
      for (const key of requirementKeys) {
        const reqRef = doc(db, 'scouts', scoutRef.id, 'requirements', key)
        await assertSucceeds(setDoc(reqRef, {
          key,
          status: 'not_submitted'
        }))
      }
      
      // Verify requirements were created
      const reqSnapshot = await getDocs(collection(db, 'scouts', scoutRef.id, 'requirements'))
      expect(reqSnapshot.size).toBe(8)
    })

    it('cannot write accessTokens', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertFails(setDoc(doc(db, 'accessTokens', 'test-token'), {
        type: 'scout',
        targetId: 'scout-1'
      }))
    })
  })

  describe('Stage validation', () => {
    const coachAUid = 'coach-a-uid'
    
    beforeAll(async () => {
      // Create coach record for coach A
      await testEnv.withSecurityRulesDisabled(async (adminContext) => {
        const adminDb = adminContext.firestore()
        await setDoc(doc(adminDb, 'coaches', coachAUid), {
          name: 'Coach A',
          email: 'coach-a@example.com',
          role: 'coach',
          createdAt: new Date().toISOString(),
        })
      })
    })
    
    it('rejects invalid stage', async () => {
      const coachAApp = testEnv.authenticatedContext(coachAUid)
      const db = coachAApp.firestore()
      
      await assertFails(setDoc(doc(db, 'scouts', 'invalid-scout'), {
        coachId: coachAUid,
        name: 'Invalid Scout',
        stage: 'bogus_stage'
      }))
    })
  })
})