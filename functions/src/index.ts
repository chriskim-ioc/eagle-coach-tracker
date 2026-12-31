// Entry point for Cloud Functions.
import { onCall } from 'firebase-functions/v2/https'
import { setGlobalOptions } from 'firebase-functions/v2'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { createToken, hashToken } from './tokens'
import { REQUIREMENT_LABELS } from './shared/constants'
import { generatePdfCallable } from './generatePdf'

// Initialize Firebase Admin SDK
initializeApp()

setGlobalOptions({ region: 'us-central1', maxInstances: 10 })

// CORS configuration for development
const corsOrigins = [
  'http://localhost:5173', // Vite dev server
  'http://localhost:3000', // Alternative dev port
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000'
]

// Simple in-memory throttling: track failed lookups by IP
const failedLookupCache = new Map<string, { count: number; firstAttempt: number }>()
const THROTTLE_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const THROTTLE_MAX_FAILURES = 20

/** Returns a hello-world payload used to confirm the emulator and function wiring work. */
export const ping = onCall({
  cors: corsOrigins
}, () => ({ ok: true, time: new Date().toISOString() }))

/**
 * Issue a new access link token for a scout, unit, or BOR.
 * Revokes any existing token of that type for the target.
 * Returns the raw token once (never stored in Firestore).
 */
export const issueLink = onCall({
  cors: corsOrigins
}, async (request) => {
  if (!request.auth) {
    throw new Error('Authentication required')
  }

  const { type, targetId } = request.data
  const coachId = request.auth.uid

  // Validate inputs
  if (!type || !targetId) {
    throw new Error('Missing required fields: type and targetId')
  }

  if (!['scout', 'unit', 'bor'].includes(type)) {
    throw new Error('Invalid token type')
  }

  const db = getFirestore()

  // Verify the coach owns the target
  if (type === 'scout') {
    const scoutDoc = await db.collection('scouts').doc(targetId).get()
    if (!scoutDoc.exists || scoutDoc.data()?.coachId !== coachId) {
      throw new Error('Scout not found or not owned by coach')
    }
  } else if (type === 'unit') {
    const unitDoc = await db.collection('units').doc(targetId).get()
    if (!unitDoc.exists || unitDoc.data()?.coachId !== coachId) {
      throw new Error('Unit not found or not owned by coach')
    }
  }

  // Generate new token
  const rawToken = createToken()
  const tokenHash = hashToken(rawToken)

  // Revoke any existing tokens of this type for this target
  const existingTokens = await db
    .collection('accessTokens')
    .where('type', '==', type)
    .where('targetId', '==', targetId)
    .where('revokedAt', '==', null)
    .get()

  const batch = db.batch()
  existingTokens.docs.forEach(doc => {
    batch.update(doc.ref, { revokedAt: FieldValue.serverTimestamp() })
  })

  // Create new token record
  const tokenRef = db.collection('accessTokens').doc(tokenHash)
  batch.set(tokenRef, {
    type,
    targetId,
    coachId,
    createdAt: FieldValue.serverTimestamp(),
    revokedAt: null,
  })

  // Update the target's token hash field
  if (type === 'scout') {
    batch.update(db.collection('scouts').doc(targetId), {
      scoutTokenHash: tokenHash,
    })
  } else if (type === 'unit') {
    batch.update(db.collection('units').doc(targetId), {
      leaderTokenHash: tokenHash,
    })
  } else if (type === 'bor') {
    batch.update(db.collection('scouts').doc(targetId), {
      borTokenHash: tokenHash,
    })
  }

  await batch.commit()

  // Return raw token (only time it's exposed)
  return { token: rawToken }
})

/**
 * Revoke an access link token.
 * Sets revokedAt timestamp on the token record.
 */
export const revokeLink = onCall({
  cors: corsOrigins
}, async (request) => {
  if (!request.auth) {
    throw new Error('Authentication required')
  }

  const { type, targetId } = request.data
  const coachId = request.auth.uid

  // Validate inputs
  if (!type || !targetId) {
    throw new Error('Missing required fields: type and targetId')
  }

  const db = getFirestore()

  // Verify the coach owns the target
  if (type === 'scout') {
    const scoutDoc = await db.collection('scouts').doc(targetId).get()
    if (!scoutDoc.exists || scoutDoc.data()?.coachId !== coachId) {
      throw new Error('Scout not found or not owned by coach')
    }
  }

  // Find and revoke all active tokens for this target
  const tokensToRevoke = await db
    .collection('accessTokens')
    .where('type', '==', type)
    .where('targetId', '==', targetId)
    .where('revokedAt', '==', null)
    .get()

  if (tokensToRevoke.empty) {
    throw new Error('No active tokens found for this target')
  }

  const batch = db.batch()
  tokensToRevoke.docs.forEach(doc => {
    batch.update(doc.ref, { revokedAt: FieldValue.serverTimestamp() })
  })

  // Clear the token hash on the target
  if (type === 'scout') {
    batch.update(db.collection('scouts').doc(targetId), {
      scoutTokenHash: '',
    })
  } else if (type === 'bor') {
    batch.update(db.collection('scouts').doc(targetId), {
      borTokenHash: '',
    })
  }

  await batch.commit()

  return { success: true }
})

/**
 * Get scout status using a public token (no authentication required).
 * Returns only safe, allow-listed fields. Never returns PII.
 */
export const getScoutStatus = onCall({
  cors: corsOrigins
}, async (request) => {
  const { token } = request.data
  
  if (!token) {
    return { error: 'Link not valid' }
  }

  // Check throttling
  const clientIp = request.rawRequest?.ip || 'unknown'
  const cacheKey = `${clientIp}:scout`
  const cacheEntry = failedLookupCache.get(cacheKey)
  
  if (cacheEntry) {
    const now = Date.now()
    if (now - cacheEntry.firstAttempt < THROTTLE_WINDOW_MS && cacheEntry.count >= THROTTLE_MAX_FAILURES) {
      return { error: 'Link not valid' }
    }
  }

  try {
    const db = getFirestore()
    
    // Hash the token and look it up
    const tokenHash = hashToken(token)
    const tokenDoc = await db.collection('accessTokens').doc(tokenHash).get()
    
    if (!tokenDoc.exists) {
      // Increment failure counter
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    const tokenData = tokenDoc.data()
    
    // Validate token type and revoked status
    if (!tokenData || tokenData.type !== 'scout' || tokenData.revokedAt) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    // Clear failure counter on success
    failedLookupCache.delete(cacheKey)
    
    // Get the scout
    const scoutDoc = await db.collection('scouts').doc(tokenData.targetId).get()
    
    if (!scoutDoc.exists) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    const scoutData = scoutDoc.data()
    
    if (!scoutData) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    // Build safe response with only allow-listed fields
    const requirementsSnapshot = await db
      .collection('scouts')
      .doc(tokenData.targetId)
      .collection('requirements')
      .get()
    
    const requirements = requirementsSnapshot.docs.map(doc => {
      const data = doc.data()
      return {
        key: doc.id,
        label: REQUIREMENT_LABELS[doc.id as keyof typeof REQUIREMENT_LABELS],
        status: data.status,
        message: data.message || null,
      }
    })
    
    // Calculate progress
    const completed = requirements.filter(r => r.status === 'complete').length
    const total = requirements.length
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0
    
    // Extract name safely (first name and last initial only)
    const firstName = scoutData.firstName || ''
    const lastName = scoutData.lastName || ''
    const lastInitial = lastName ? lastName[0] : ''
    
    return {
      scout: {
        firstName,
        lastInitial,
        stage: scoutData.stage,
        stageDates: scoutData.stageDates || {},
        requirements,
        progress: {
          completed,
          total,
          percent,
        },
      },
    }
  } catch (_error) {
    // Increment failure counter on any error
    if (cacheEntry) {
      cacheEntry.count++
    } else {
      failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
    }
    
    // Return generic error to avoid leaking information
    return { error: 'Link not valid' }
  }
})

/**
 * Get unit status using a public token (no authentication required).
 * Returns only safe, allow-listed fields. Never returns PII.
 */
export const getUnitStatus = onCall({
  cors: corsOrigins
}, async (request) => {
  const { token } = request.data
  
  if (!token) {
    return { error: 'Link not valid' }
  }

  // Check throttling
  const clientIp = request.rawRequest?.ip || 'unknown'
  const cacheKey = `${clientIp}:unit`
  const cacheEntry = failedLookupCache.get(cacheKey)
  
  if (cacheEntry) {
    const now = Date.now()
    if (now - cacheEntry.firstAttempt < THROTTLE_WINDOW_MS && cacheEntry.count >= THROTTLE_MAX_FAILURES) {
      return { error: 'Link not valid' }
    }
  }

  try {
    const db = getFirestore()
    
    // Hash the token and look it up
    const tokenHash = hashToken(token)
    const tokenDoc = await db.collection('accessTokens').doc(tokenHash).get()
    
    if (!tokenDoc.exists) {
      // Increment failure counter
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    const tokenData = tokenDoc.data()
    
    // Validate token type and revoked status
    if (!tokenData || tokenData.type !== 'unit' || tokenData.revokedAt) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    // Clear failure counter on success
    failedLookupCache.delete(cacheKey)
    
    // Get the unit
    const unitDoc = await db.collection('units').doc(tokenData.targetId).get()
    
    if (!unitDoc.exists) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    const unitData = unitDoc.data()
    
    if (!unitData) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    // Get all scouts in this unit owned by the same coach
    const scoutsSnapshot = await db
      .collection('scouts')
      .where('unitId', '==', tokenData.targetId)
      .where('coachId', '==', tokenData.coachId)
      .get()
    
    const scouts = []
    
    // Exclude scouts in stage 'done' older than 90 days
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)
    
    for (const scoutDoc of scoutsSnapshot.docs) {
      const scoutData = scoutDoc.data()
      
      // Skip scouts in 'done' stage older than 90 days
      if (scoutData.stage === 'done' && scoutData.updatedAt) {
        try {
          const updatedAt = scoutData.updatedAt.toDate()
          if (updatedAt < ninetyDaysAgo) {
            continue
          }
        } catch {
          // If we can't parse the timestamp, don't skip the scout
        }
      }
      
      // Get requirements for progress calculation
      const requirementsSnapshot = await db
        .collection('scouts')
        .doc(scoutDoc.id)
        .collection('requirements')
        .get()
      
      const requirements = requirementsSnapshot.docs.map(doc => {
        const data = doc.data()
        return {
          status: data.status,
          message: data.message || null,
        }
      })
      
      // Calculate progress and outstanding count
      const completed = requirements.filter(r => r.status === 'complete').length
      const total = requirements.length
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0
      const outstandingCount = total - completed
      const needsCorrection = requirements.some(r => r.status === 'needs_correction')
      
      // Extract name safely (first name and last initial only)
      const firstName = scoutData.firstName || ''
      const lastName = scoutData.lastName || ''
      const lastInitial = lastName ? lastName[0] : ''
      
      scouts.push({
        firstName,
        lastInitial,
        stage: scoutData.stage,
        progress: {
          percent,
          outstandingCount,
        },
        needsCorrection,
      })
    }
    
    return {
      unit: {
        troopNumber: unitData.troopNumber,
        scouts,
      },
    }
  } catch (_error) {
    // Increment failure counter on any error
    if (cacheEntry) {
      cacheEntry.count++
    } else {
      failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
    }
    
    // Return generic error to avoid leaking information
    return { error: 'Link not valid' }
  }
})
/**
 * Get BOR form data using a public token (no authentication required).
 * Returns scout name and current BOR data if token is valid.
 */
export const getBorForm = onCall({
  cors: corsOrigins
}, async (request) => {
  const { token } = request.data
  
  if (!token) {
    return { error: 'Link not valid' }
  }

  // Check throttling
  const clientIp = request.rawRequest?.ip || 'unknown'
  const cacheKey = `${clientIp}:bor`
  const cacheEntry = failedLookupCache.get(cacheKey)
  
  if (cacheEntry) {
    const now = Date.now()
    if (now - cacheEntry.firstAttempt < THROTTLE_WINDOW_MS && cacheEntry.count >= THROTTLE_MAX_FAILURES) {
      return { error: 'Link not valid' }
    }
  }

  try {
    const db = getFirestore()
    
    // Hash the token and look it up
    const tokenHash = hashToken(token)
    const tokenDoc = await db.collection('accessTokens').doc(tokenHash).get()
    
    if (!tokenDoc.exists) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    const tokenData = tokenDoc.data()
    
    // Validate token type and revoked status
    if (!tokenData || tokenData.type !== 'bor' || tokenData.revokedAt) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    // Clear failure counter on success
    failedLookupCache.delete(cacheKey)
    
    // Get the scout
    const scoutDoc = await db.collection('scouts').doc(tokenData.targetId).get()
    
    if (!scoutDoc.exists) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    const scoutData = scoutDoc.data()
    
    if (!scoutData) {
      return { error: 'Scout not found' }
    }
    
    // Get BOR data
    const borDoc = await db.collection('scouts').doc(tokenData.targetId).collection('bor').doc('current').get()
    
    const borData = borDoc.exists ? borDoc.data() : null
    
    return {
      scout: {
        firstName: scoutData.firstName,
        lastInitial: scoutData.lastName.charAt(0),
        stage: scoutData.stage,
      },
      bor: borData ? {
        date: borData.date,
        time: borData.time,
        location: borData.location,
        attendees: borData.attendees,
        outcome: borData.outcome,
      } : null,
    }
  } catch (_error) {
    // Increment failure counter on any error
    if (cacheEntry) {
      cacheEntry.count++
    } else {
      failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
    }
    
    // Return generic error to avoid leaking information
    return { error: 'Link not valid' }
  }
})

/**
 * Submit BOR data using a public token.
 * Validates data, writes BOR record, and updates scout stage if appropriate.
 */
export const submitBor = onCall({
  cors: corsOrigins
}, async (request) => {
  const { token, data } = request.data
  
  if (!token || !data) {
    return { error: 'Missing required fields' }
  }

  // Check throttling
  const clientIp = request.rawRequest?.ip || 'unknown'
  const cacheKey = `${clientIp}:bor-submit`
  const cacheEntry = failedLookupCache.get(cacheKey)
  
  if (cacheEntry) {
    const now = Date.now()
    if (now - cacheEntry.firstAttempt < THROTTLE_WINDOW_MS && cacheEntry.count >= THROTTLE_MAX_FAILURES) {
      return { error: 'Link not valid' }
    }
  }

  try {
    const db = getFirestore()
    
    // Hash the token and look it up
    const tokenHash = hashToken(token)
    const tokenDoc = await db.collection('accessTokens').doc(tokenHash).get()
    
    if (!tokenDoc.exists) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    const tokenData = tokenDoc.data()
    
    // Validate token type and revoked status
    if (!tokenData || tokenData.type !== 'bor' || tokenData.revokedAt) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    // Check submission cap (10 per token per day)
    const today = new Date().toISOString().split('T')[0]
    const submissionsRef = db.collection('borSubmissions')
      .where('tokenHash', '==', tokenHash)
      .where('date', '==', today)
    
    const submissionsSnapshot = await submissionsRef.get()
    if (submissionsSnapshot.size >= 10) {
      return { error: 'Submission limit reached for today' }
    }
    
    // Get the scout
    const scoutDoc = await db.collection('scouts').doc(tokenData.targetId).get()
    
    if (!scoutDoc.exists) {
      if (cacheEntry) {
        cacheEntry.count++
      } else {
        failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
      }
      return { error: 'Link not valid' }
    }
    
    const scoutData = scoutDoc.data()
    
    if (!scoutData) {
      return { error: 'Scout not found' }
    }
    
    // Validate scout stage
    if (scoutData.stage !== 'council_approved' && scoutData.stage !== 'bor_scheduled') {
      return { error: 'Scout is not ready for Board of Review' }
    }
    
    // Check if outcome is already decided
    const borDoc = await db.collection('scouts').doc(tokenData.targetId).collection('bor').doc('current').get()
    if (borDoc.exists && borDoc.data()?.outcome !== 'pending') {
      return { error: 'BOR outcome already decided' }
    }
    
    // Validate BOR data
    const { validateBorData } = await import('./shared/bor.js')
    const validatedData = validateBorData(data)
    
    // Clear failure counter on success
    failedLookupCache.delete(cacheKey)
    
    // Write BOR record
    const borRef = db.collection('scouts').doc(tokenData.targetId).collection('bor').doc('current')
    await borRef.set({
      ...validatedData,
      submittedAt: FieldValue.serverTimestamp(),
      submittedVia: 'link',
    })
    
    // Write activity entry
    await db.collection('scouts').doc(tokenData.targetId).collection('activity').add({
      action: 'bor_submitted',
      timestamp: FieldValue.serverTimestamp(),
      details: { submittedVia: 'link' },
    })
    
    // Update scout stage if moving from council_approved to bor_scheduled
    if (scoutData.stage === 'council_approved') {
      await scoutDoc.ref.update({
        stage: 'bor_scheduled',
        stageDates: {
          ...scoutData.stageDates,
          bor_scheduled: today,
        },
        updatedAt: FieldValue.serverTimestamp(),
      })
    }
    
    // Record submission for cap tracking
    await db.collection('borSubmissions').add({
      tokenHash,
      date: today,
      timestamp: FieldValue.serverTimestamp(),
    })
    
    return { success: true }
  } catch (_error) {
    // Increment failure counter on any error
    if (cacheEntry) {
      cacheEntry.count++
    } else {
      failedLookupCache.set(cacheKey, { count: 1, firstAttempt: Date.now() })
    }
    
    // Return generic error to avoid leaking information
    return { error: 'Submission failed' }
  }
})

// Export the PDF generation callable function
export { generatePdfCallable }
