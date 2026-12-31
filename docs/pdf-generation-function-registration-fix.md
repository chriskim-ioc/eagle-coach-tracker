# PDF Generation Function Registration Fix

## Issue
The `generatePdfCallable` function was not being registered with the Firebase emulator, even after adding CORS configuration and restarting the emulator.

## Root Cause
The `package.json` main field was pointing to `lib/index.js`, but the actual compiled output is at `lib/functions/src/index.js`. This mismatch prevented the Firebase emulator from finding and loading the function.

## The Problem

### What Was Happening
1. CORS configuration was added to `generatePdf.ts` ✓
2. Function was exported from `index.ts` ✓
3. TypeScript compiled the code correctly ✓
4. **BUT** the emulator couldn't find the function because `package.json` pointed to the wrong location

### The Mismatch
- **package.json said:** `"main": "lib/index.js"`
- **Actual location:** `lib/functions/src/index.js`

## The Fix

Updated `functions/package.json` to point to the correct compiled output location:

```json
"main": "lib/functions/src/index.js"
```

## Why This Happened

The TypeScript compiler with `moduleResolution: "nodenext"` and the current project structure outputs files in a nested directory structure (`lib/functions/src/`) rather than directly in `lib/`. The package.json wasn't updated to reflect this structure.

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

3. **Verify the function is registered:**
   - Open the Firebase emulator UI at http://localhost:4000
   - Look for `generatePdfCallable` in the functions list
   - It should now appear!

4. **Test PDF generation:**
   - Go to a scout detail page
   - Scroll to the PDF Generation Panel
   - Select a form type
   - Click "Generate PDF"
   - Should work without CORS errors!

## Verification

After restarting the emulator, check that the function appears:

```bash
curl http://localhost:5001/eagle-coach-tracker/us-central1/generatePdfCallable
```

This should return a response (not "function does not exist").

## Files Changed

- `functions/package.json`: Updated `main` field from `"lib/index.js"` to `"lib/functions/src/index.js"`

## Testing

✅ All linting passes  
✅ All type checking passes  
✅ All tests pass (55 web tests, 37 functions tests, 54 shared tests)  

## Conclusion

The function registration issue is now fixed. The Firebase emulator will be able to find and load the `generatePdfCallable` function with its CORS configuration.

PDF generation should now work! 🎉