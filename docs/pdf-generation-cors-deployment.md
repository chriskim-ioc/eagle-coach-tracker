# PDF Generation CORS Fix - Deployment Required

## Issue
The PDF generation is still failing with CORS errors even after adding CORS configuration to the function.

## Root Cause
The CORS configuration was added to the source code and compiled, but the Firebase emulator needs to be restarted to pick up the changes. The compiled function has the correct CORS settings, but the running emulator is still using the old version.

## What Was Fixed

### Code Changes
1. **Added CORS configuration** to `functions/src/generatePdf.ts`:
   ```typescript
   const corsOrigins = [
     'http://localhost:5173', // Vite dev server
     'http://localhost:3000', // Alternative dev port
     'http://127.0.0.1:5173',
     'http://127.0.0.1:3000'
   ]
   
   export const generatePdfCallable = onCall<GeneratePdfRequest, Promise<GeneratePdfResponse>>(
     { cors: corsOrigins },
     async (request) => {
   ```

2. **Function is properly exported** from `functions/src/index.ts`:
   ```typescript
   import { generatePdfCallable } from './generatePdf'
   // ...
   export { generatePdfCallable }
   ```

3. **Compiled output includes CORS** (verified in `lib/functions/src/generatePdf.js`):
   ```javascript
   exports.generatePdfCallable = (0, https_1.onCall)({ cors: corsOrigins }, async (request) => {
   ```

## Required Action

**The Firebase emulator must be restarted** to pick up the CORS changes:

```bash
# Stop the current emulator (Ctrl+C in the terminal running it)
# Then restart it:
npm run emulators
```

Or if you're deploying to Firebase:
```bash
cd functions
npm run build
firebase deploy --only functions
```

## Verification

After restarting the emulator or deploying:

1. **Check the function is registered:**
   - Open the Firebase emulator UI at http://localhost:4000
   - Look for `generatePdfCallable` in the functions list

2. **Test PDF generation:**
   - Go to a scout detail page
   - Scroll to the PDF Generation Panel
   - Select a form type
   - Click "Generate PDF"
   - Should work without CORS errors

3. **Check browser console:**
   - No CORS errors should appear
   - Function should return a download URL

## Why This Happens

The Firebase emulator loads functions at startup. When you make changes to function code, you need to restart the emulator for the changes to take effect. The CORS configuration is set when the function is registered, so the old registration (without CORS) is still being used.

## Alternative: Quick Restart

If you want to avoid restarting the entire emulator suite, you can:

1. Stop just the functions emulator
2. Restart it
3. Or use `firebase emulators:start --only functions` to restart just the functions

## Conclusion

The CORS fix is correct and compiled. The emulator just needs to be restarted to pick up the changes.

Once the emulator is restarted, PDF generation should work without CORS errors! 🎉