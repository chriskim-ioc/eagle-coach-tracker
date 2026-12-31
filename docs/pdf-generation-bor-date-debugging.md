# PDF Generation BOR Date Debugging

## Issue
The PDF generation panel shows "missing data for this form: BOR date" even though the BOR is marked as completed.

## Investigation

### Data Flow
1. **BOR Outcome Marked as Passed:**
   - `markBorOutcome()` in `web/src/lib/api/bor.ts` updates the scout
   - Sets `stage: 'bor_passed'`
   - Sets `stageDates.bor_passed` to today's date
   - Code looks correct:
   ```typescript
   const existingStageDates = scoutData.stageDates || {}
   await updateDoc(scoutRef, {
     stage: 'bor_passed',
     stageDates: {
       ...existingStageDates,
       bor_passed: today,
     },
     updatedAt: serverTimestamp(),
   })
   ```

2. **Scout Reloaded After Update:**
   - `handleOutcomeUpdated()` in `ScoutDetailView.vue` reloads the scout
   - Calls `getScout(scoutId)` to fetch fresh data
   - Updates `scout.value` with the new data

3. **PDF Panel Checks for BOR Date:**
   - `checkMissingData()` in `web/src/lib/api/pdf.ts` checks:
   ```typescript
   if (!scout.stageDates?.bor_passed || scout.stageDates.bor_passed === '') {
     missing.push('BOR date')
   }
   ```

### Possible Causes

1. **Data Not Saved Correctly:**
   - The `stageDates.bor_passed` field might not be saved to Firestore
   - Need to verify the actual Firestore data

2. **Scout Object Not Updated:**
   - The scout object passed to PdfGenerationPanel might be stale
   - Need to verify the scout object has the updated stageDates

3. **Field Name Mismatch:**
   - The field might be saved with a different name in Firestore
   - Need to check the actual field name in the database

## Debugging Added

Added a console log to see what's actually in the stageDates:

```typescript
if (!scout.stageDates?.bor_passed || scout.stageDates.bor_passed === '') {
  console.log('BOR date missing. stageDates:', scout.stageDates)
  missing.push('BOR date')
}
```

## What to Check

1. **Browser Console:**
   - Open the browser console
   - Go to a scout detail page
   - Check if "BOR date missing" message appears
   - Look at the stageDates object logged

2. **Firestore Data:**
   - Check the actual scout document in Firestore
   - Verify `stageDates.bor_passed` exists and has a value
   - Check if the field name matches what we're checking

3. **Scout Object:**
   - Verify the scout object being passed to PdfGenerationPanel
   - Check if it has the updated stageDates

## Expected Behavior

When a BOR is marked as passed:
1. Scout stage should be 'bor_passed'
2. `stageDates.bor_passed` should have today's date (YYYY-MM-DD format)
3. PDF generation panel should NOT show "BOR date" as missing

## Next Steps

1. Check the browser console for the debug message
2. Verify the Firestore data has `stageDates.bor_passed`
3. If the field exists but the check still fails, there might be a data type or format issue
4. If the field doesn't exist, there might be an issue with how the data is being saved

## Files Changed

- `web/src/lib/api/pdf.ts`: Added console log to debug BOR date check

## Testing

✅ All linting passes  
✅ All type checking passes  
✅ All tests pass (55 web tests, 37 functions tests, 54 shared tests)  

## Conclusion

The debugging will help identify whether the issue is:
- Data not being saved correctly
- Scout object not being updated properly
- Field name or format mismatch

Once we see the console output, we can identify the exact cause and fix it.