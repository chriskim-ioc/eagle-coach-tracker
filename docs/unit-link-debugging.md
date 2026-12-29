# Unit Link Debugging Summary

## Issue
User reported that unit links generated from the "Manage Links" modal were showing "Link Not Valid" error when accessed.

## Root Causes Identified

### 1. Missing Unit Ownership Verification (Security Issue)
The `issueLink` function was only verifying coach ownership for scouts, not for units. This meant a coach could potentially issue a token for a unit they don't own.

**Fix**: Added unit ownership verification in the `issueLink` function:
```typescript
} else if (type === 'unit') {
  const unitDoc = await db.collection('units').doc(targetId).get()
  if (!unitDoc.exists || unitDoc.data()?.coachId !== coachId) {
    throw new Error('Unit not found or not owned by coach')
  }
}
```

### 2. Timestamp Handling Issue (Potential Bug)
The `getUnitStatus` function was trying to access `scoutData.updatedAt?.toDate()` which could fail if `updatedAt` is not a proper Firestore Timestamp or doesn't exist.

**Fix**: Added try-catch block and proper checking:
```typescript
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
```

## How to Test

1. **Start the Firebase emulator**:
   ```bash
   npm run emulators
   ```

2. **Sign in as a coach** and create a unit if you don't have one.

3. **Generate a unit link**:
   - Go to `/app/units`
   - Click "Manage Links" on a unit
   - Click "Generate New Link"
   - Copy the generated URL

4. **Access the unit link**:
   - Open the copied URL in a new incognito/private window (to avoid authentication issues)
   - The page should load and show the unit's scouts

5. **Check browser console** for any errors if it still doesn't work.

## Common Issues to Check

1. **Emulator running**: Make sure the Firebase emulator is running on ports 5001 (functions), 8080 (firestore), and 9099 (auth).

2. **Token in database**: Check the Firestore emulator to see if the token hash exists in the `accessTokens` collection with:
   - `type: 'unit'`
   - `targetId: <unit-id>`
   - `coachId: <coach-uid>`
   - `revokedAt: null`

3. **Unit exists**: Verify the unit document exists in the `units` collection with the correct `coachId`.

4. **Scouts exist**: Verify there are scouts in the `scouts` collection with matching `unitId` and `coachId`.

## Debugging Steps

If the issue persists:

1. **Check Cloud Functions logs**:
   ```bash
   firebase functions:log --only getUnitStatus
   ```

2. **Check browser console** for network errors or CORS issues.

3. **Verify the token format**: Tokens should be 43 characters (base64url encoded).

4. **Test with a known good token**: Generate a token manually and test it.

## Files Modified

1. `functions/src/index.ts`:
   - Added unit ownership verification in `issueLink`
   - Improved timestamp handling in `getUnitStatus`

2. `scripts/diagnose-unit-link.ts` (new):
   - Diagnostic script for testing token generation and hashing

## Next Steps

After applying these fixes, the unit link should work correctly. If you still encounter issues, check the debugging steps above and verify that:
- The Firebase emulator is running
- The token exists in the database
- The unit and scouts exist with correct ownership
- No errors in the browser console or Cloud Functions logs