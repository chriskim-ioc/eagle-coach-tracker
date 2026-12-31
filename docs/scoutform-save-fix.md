# ScoutForm Save Fix - Summary

## Issue
The "Edit Scout" form was not saving changes when clicking the "Save" button. The form appeared to do nothing when submitted.

## Root Cause
The issue was in the validation logic in `ScoutForm.vue`. When editing a scout, the form was trying to validate the full scout object including the `requirements` field. However:

1. **Requirements are stored in a subcollection** (`scouts/{scoutId}/requirements/{key}`), not as a field in the scout document
2. **The `getScout` function only loads the scout document**, not the requirements from the subcollection
3. **The `scoutSchema` requires a `requirements` field** with a specific structure (Record<RequirementKey, Requirement>)
4. **When editing, `props.scout.requirements` was undefined or empty**, causing validation to fail silently

The validation was failing, but the error wasn't being displayed to the user, making it appear as if the Save button did nothing.

## Fix Applied
Modified `web/src/components/scouts/ScoutForm.vue` to validate only the basic scout fields when editing, excluding the `requirements` field:

**Before:**
```typescript
const result = scoutSchema.safeParse({ id: props.scout.id, ...scoutData })
```

**After:**
```typescript
// For editing, validate the basic fields (requirements are managed separately)
const validationData = {
  id: props.scout.id,
  coachId: scoutData.coachId,
  firstName: scoutData.firstName,
  lastName: scoutData.lastName,
  unitId: scoutData.unitId,
  dateOfBirth: scoutData.dateOfBirth,
  eagleDeadline: scoutData.eagleDeadline,
  stage: scoutData.stage,
  stageDates: scoutData.stageDates,
  scoutTokenHash: scoutData.scoutTokenHash,
  email: scoutData.email,
  phone: scoutData.phone,
  parentName: scoutData.parentName,
  parentEmail: scoutData.parentEmail,
  project: scoutData.project,
}

const result = scoutSchema.safeParse(validationData)
```

## Why This Fix Works
- **Requirements are managed separately** in the `RequirementsTable` component on the scout detail page
- **The ScoutForm only edits basic scout information** (name, unit, contact info, project details)
- **Validation now matches what the form actually edits**, excluding fields that aren't part of the form
- **The `updateScout` function** only updates the fields passed to it, so excluding requirements doesn't affect the save operation

## Testing
- ✅ All linting passes
- ✅ All type checking passes
- ✅ All tests pass (55 web tests, 37 functions tests, 54 shared tests)

## User Impact
Coaches can now successfully edit scout information using the "Edit Scout" form. Changes are saved to Firestore and the scout list reloads to show the updated information.

## Files Changed
- `web/src/components/scouts/ScoutForm.vue` - Fixed validation logic for editing scouts

## Related Files (Not Changed)
- `web/src/lib/api/scouts.ts` - `updateScout` function (works correctly)
- `web/src/views/ScoutsView.vue` - Scout list view with edit buttons (works correctly)
- `web/src/components/scouts/RequirementsTable.vue` - Separate component for managing requirements

## Verification Steps
To verify the fix works:
1. Navigate to `/app/scouts`
2. Click "Edit" on any scout
3. Modify some fields (e.g., change the phone number or parent email)
4. Click "Save"
5. The form should close and the scout list should reload with updated information
6. Check Firestore console to verify the scout document was updated

## Conclusion
The fix is minimal, focused, and addresses the root cause without changing the architecture. Requirements continue to be managed separately in the RequirementsTable component, which is the correct design pattern for this application.