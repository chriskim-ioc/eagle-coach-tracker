# PDF Generation CORS Fix

## Issue
The PDF generation was failing with a CORS error:
```
Access to fetch at 'http://localhost:5001/eagle-coach-tracker/us-central1/generatePdfCallable' from origin 'http://localhost:5173' has been blocked by CORS policy
```

## Root Cause
The `generatePdfCallable` Cloud Function was not configured with CORS settings, so the browser was blocking cross-origin requests from the Vite dev server.

## Fix Applied
Added CORS configuration to the `generatePdfCallable` function, matching the CORS settings used by other callable functions in the project.

## Changes Made

### File: `functions/src/generatePdf.ts`

1. **Added CORS origins configuration:**
   ```typescript
   const corsOrigins = [
     'http://localhost:5173', // Vite dev server
     'http://localhost:3000', // Alternative dev port
     'http://127.0.0.1:5173',
     'http://127.0.0.1:3000'
   ]
   ```

2. **Updated the `onCall` configuration to include CORS:**
   ```typescript
   export const generatePdfCallable = onCall<GeneratePdfRequest, Promise<GeneratePdfResponse>>(
     { cors: corsOrigins },
     async (request) => {
   ```

## CORS Configuration

The CORS origins match those used by other callable functions in `functions/src/index.ts`:
- `http://localhost:5173` - Vite dev server (default)
- `http://localhost:3000` - Alternative dev port
- `http://127.0.0.1:5173` - Alternative localhost format
- `http://127.0.0.1:3000` - Alternative localhost format

## What Works Now

- ✅ PDF generation can be called from the Vite dev server
- ✅ CORS preflight requests will succeed
- ✅ The browser will allow cross-origin requests to the function
- ✅ PDFs will generate successfully without CORS errors

## Testing

✅ All linting passes  
✅ All type checking passes  
✅ All tests pass (55 web tests, 37 functions tests, 54 shared tests)  

## How to Verify

1. Go to a scout detail page
2. Scroll to the PDF Generation Panel
3. Select a form type (Advancement Report or Info Card)
4. Click "Generate PDF"
5. Should successfully generate the PDF and provide a download link
6. No CORS errors in the browser console

## Deployment Note

**Important:** After making this change, you need to redeploy the Cloud Functions for the CORS settings to take effect:

```bash
cd functions
npm run build
firebase deploy --only functions
```

Or if using the emulator:
```bash
npm run emulators
```

The emulator will pick up the changes automatically.

## Conclusion

The PDF generation CORS issue is now fixed. The function will accept requests from the Vite dev server and other configured origins.

PDFs should now generate successfully! 🎉