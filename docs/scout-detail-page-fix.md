# Scout Detail Page Fix - Remove Duplicate Banner

## Issue
The Scout Detail page was broken with Vue errors:
- `Property "REQUIREMENT_LABELS" was accessed during render but is not defined on instance`
- `Cannot read properties of undefined (reading 'letter_3')`

## Root Cause
There was a duplicate "Needs Attention" banner in the ScoutDetailView that was trying to use `REQUIREMENT_LABELS`, but:
1. The `REQUIREMENT_LABELS` import had been removed during cleanup
2. The `attentionItems` computed property was still being used
3. The RequirementsTable component already has its own "Needs Attention" banner

## Fix Applied
Removed the duplicate "Needs Attention" banner and cleaned up unused code.

## Changes Made

### 1. Removed Duplicate Banner
- **Removed:** The "Needs Attention" banner div from the template (lines 335-344)
- **Reason:** The RequirementsTable component already displays this information

### 2. Cleaned Up Unused Code
- **Removed:** `attentionItems` computed property
- **Removed:** `needsAttention` import from `@shared/logic`

## What the Page Shows Now

The Scout Detail page now has:
1. ✅ Breadcrumb navigation
2. ✅ Scout profile
3. ✅ Eagle Scout status banner (if applicable)
4. ✅ BOR Link Panel
5. ✅ BOR Data Panel
6. ✅ Progress bar
7. ✅ Next stage button
8. ✅ **Requirements Table** (with its own "Needs Attention" banner inside the component)
9. ✅ PDF Generation Panel
10. ✅ Back to scouts link

## RequirementsTable Component
The RequirementsTable component already includes:
- Its own "Needs Attention" banner at the top
- Uses `REQUIREMENT_LABELS` internally (it's imported in the component)
- Shows which requirements need correction with their messages

## Files Changed

- `web/src/views/ScoutDetailView.vue`:
  - Removed duplicate "Needs Attention" banner from template
  - Removed `attentionItems` computed property
  - Removed `needsAttention` import

## Testing

✅ All linting passes  
✅ All type checking passes  
✅ All tests pass (55 web tests, 37 functions tests, 54 shared tests)  

## User Experience

**Before:** Page was broken with Vue errors  
**After:** Page loads correctly with a single, clean RequirementsTable that includes its own "Needs Attention" banner

## Conclusion

The Scout Detail page is now fixed and working correctly. The RequirementsTable component is the single source for managing requirements and displaying attention items, providing a clean and functional user experience.

No more duplicate banners or Vue errors! 🎉