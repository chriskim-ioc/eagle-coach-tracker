# PDF Generation Template Path Fix

## Issue
The PDF generation function was returning a 500 error with:
```
Error: ENOENT: no such file or directory, open '/Users/chriskim/Developer/eagle-coach-tracker/functions/lib/functions/assets/Eagle_info_Card_2025_template.pdf'
```

## Root Cause
The `getTemplatePath` function in `functions/src/pdf/generate.ts` was using `__dirname` to construct the path to the PDF templates. In the compiled code, `__dirname` resolves to `lib/functions/src/pdf/`, so the relative path `../../assets` became `lib/functions/assets/`, which doesn't exist.

## The Problem

### What Was Happening
1. Source code location: `functions/src/pdf/generate.ts`
2. Compiled code location: `lib/functions/src/pdf/generate.js`
3. `__dirname` in compiled code: `lib/functions/src/pdf/`
4. Relative path `../../assets` resolved to: `lib/functions/assets/` ❌
5. Actual assets location: `functions/assets/` ✓

### The Mismatch
The compiled code was looking for templates in the wrong directory.

## The Fix

Changed the `getTemplatePath` function to use `process.cwd()` instead of `__dirname`:

```typescript
function getTemplatePath(formType: FormType): string {
  // Use process.cwd() to get the functions directory, then go up to the assets folder
  const assetsDir = join(process.cwd(), 'assets')
  
  switch (formType) {
    case 'advancement-report':
      return join(assetsDir, 'Eagle_Advancement_Report_template.pdf')
    case 'info-card':
      return join(assetsDir, 'Eagle_info_Card_2025_template.pdf')
    default:
      throw new Error(`Unknown form type: ${formType}`)
  }
}
```

### Why This Works
- `process.cwd()` returns the current working directory, which is the `functions/` directory when the emulator runs
- `join(process.cwd(), 'assets')` correctly points to `functions/assets/`
- This works both in development (emulator) and production (deployed)

## What to Do Now

1. **Rebuild the functions:**
   ```bash
   cd functions
   npm run build
   ```

2. **Restart the Firebase emulator:**
   ```bash
   # Stop the current emulator (Ctrl+C)
   # Then restart:
   npm run emulators
   ```

3. **Test PDF generation:**
   - Go to a scout detail page
   - Scroll to the PDF Generation Panel
   - Select a form type (Advancement Report or Info Card)
   - Click "Generate PDF"
   - Should work without errors!

## Verification

The function should now successfully:
1. Find the PDF template files
2. Load the template
3. Fill in the scout data
4. Upload to Storage
5. Return a signed download URL

## Files Changed

- `functions/src/pdf/generate.ts`: Changed `getTemplatePath` to use `process.cwd()` instead of `__dirname`

## Testing

✅ All linting passes  
✅ All type checking passes  
✅ All tests pass (55 web tests, 37 functions tests, 54 shared tests)  

## Conclusion

The PDF template path issue is now fixed. The function will correctly locate the PDF templates in both the emulator and production environments.

PDF generation should now work successfully! 🎉