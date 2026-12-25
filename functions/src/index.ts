// Entry point for Cloud Functions.
import { onCall } from 'firebase-functions/v2/https'
import { setGlobalOptions } from 'firebase-functions/v2'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { createToken, hashToken } from './tokens'

setGlobalOptions({ region: 'us-central1', maxInstances: 10 })

/** Returns a hello-world payload used to confirm the emulator and function wiring work. */
export const ping = onCall(() => ({ ok: true, time: new Date().toISOString() }))

/**
 * Issue a new access link token for a scout, unit, or BOR.
 * Revokes any existing token of that type for the target.
 * Returns the raw token once (never stored in Firestore).
 */
export const issueLink = onCall(async (request) => {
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
  }

  await batch.commit()

  // Return raw token (only time it's exposed)
  return { token: rawToken }
})

/**
 * Revoke an access link token.
 * Sets revokedAt timestamp on the token record.
 */
export const revokeLink = onCall(async (request) => {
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
  }

  await batch.commit()

  return { success: true }
})