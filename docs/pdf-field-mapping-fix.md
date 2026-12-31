# PDF Generation Field Mapping Fix

## Issue
The PDF generation was showing "Missing data for this form: Beneficiary" even though the scout's Beneficiary field was filled in the Edit Scout form.

## Root Cause
The `checkMissingData` function in `web/src/lib/api/pdf.ts` was checking for the wrong field name:
- **Checked:** `scout.project?.beneficiary`
- **Actual field:** `scout.project?.beneficiaryName`

The `Project` interface defines the field as `beneficiaryName`, not `beneficiary`.

## Fix Applied
Updated the `checkMissingData` function to use the correct field name `beneficiaryName` instead of `beneficiary`.

## Changes Made

### File: `web/src/lib/api/pdf.ts`
- Changed `scout.project?.beneficiary` to `scout.project?.beneficiaryName` in both:
  - `advancement-report` form check
  - `info-card` form check

## Project Interface
```typescript
export interface Project {
  title: string
  beneficiaryName: string  // ← This is the correct field name
  beneficiaryAddress: string
  cost?: number
  hours?: number
}
```

## What Works Now

The PDF generation panel will now correctly check for:
- ✅ `scout.project?.title` - Project title
- ✅ `scout.project?.beneficiaryName` - Beneficiary name
- ✅ `scout.project?.beneficiaryAddress` - Beneficiary address (for info-card)
- ✅ `scout.project?.hours` - Project hours
- ✅ `scout.project?.cost` - Project cost
- ✅ `scout.stageDates?.bor_passed` - BOR date (for advancement-report)
- ✅ `scout.parentName` - Parent name (for info-card)
- ✅ `scout.parentEmail` - Parent email (for info-card)

## Testing

✅ All linting passes  
✅ All type checking passes  
✅ All tests pass (55 web tests, 37 functions tests, 54 shared tests)  

## How to Verify

1. Go to a scout detail page that has project data filled in
2. Scroll to the PDF Generation Panel
3. Select "Advancement Report" or "Info Card"
4. The "Missing data" warning should no longer show "Beneficiary" if the beneficiary name is filled
5. Click "Generate PDF"
6. Should successfully generate and provide a download link

## Conclusion

The field mapping is now correct. The PDF generation panel will accurately check for missing data using the correct field name `beneficiaryName` from the Project interface.

No more false "Missing data: Beneficiary" warnings! 🎉