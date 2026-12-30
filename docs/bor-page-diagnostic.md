# Diagnostic script to test BOR page

## Check 1: Verify the token works with curl

```bash
# Get the current token
cat test-tokens.json

# Test the token with curl
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/getBorForm \
  -H "Content-Type: application/json" \
  -d '{"data": {"token": "<YOUR_TOKEN>"}}'
```

Expected output: `{"result":{"scout":{"firstName":"John","lastInitial":"S"},"bor":null}}`

## Check 2: Verify the web app is running

```bash
curl -s http://localhost:5173 | head -5
```

Expected: HTML content

## Check 3: Check browser console

1. Open the BOR page in your browser
2. Press F12 to open DevTools
3. Go to the Console tab
4. Look for any error messages
5. Check the Network tab to see if the Cloud Function is being called

## Check 4: Verify the URL format

The URL should be:
```
http://localhost:5173/b/<TOKEN>
```

NOT:
```
http://localhost:5173/b/  (missing token)
http://localhost:5173/b/<wrong_token>
```

## Check 5: Test with a fresh token

```bash
# Set up fresh test data
npm run setup-test-data

# Copy the token from the output
# Use it in the URL: http://localhost:5173/b/<TOKEN>
```

## Common Issues

### Issue: "Link not valid" error

**Possible causes:**
1. Token is incorrect or expired
2. Token is for a different scout type (scout vs bor)
3. Token was revoked
4. Web app is using old token

**Solution:**
1. Run `npm run setup-test-data` to get fresh tokens
2. Copy the exact token from the output
3. Use it in the URL: `http://localhost:5173/b/<TOKEN>`

### Issue: Form doesn't load

**Possible causes:**
1. Emulator not running
2. Cloud Functions not deployed
3. Network error

**Solution:**
1. Check that emulator is running: `npm run emulators`
2. Check browser console for errors
3. Check Network tab in DevTools

### Issue: Wrong token type

The BOR page requires a token with type `bor`, not `scout` or `unit`.

Check the token type in the setup output:
```
🔑 BOR Tokens:
   Scout ready for BOR: <TOKEN>  <-- This is type 'bor' ✓
   Scout not ready: <TOKEN>      <-- This is type 'bor' ✓
   Scout token (wrong type): <TOKEN>  <-- This is type 'scout' ✗
```

## Quick Test

Run this complete test:

```bash
# 1. Start emulator (if not running)
npm run emulators

# 2. Set up fresh test data
npm run setup-test-data

# 3. Copy the "Scout ready for BOR" token

# 4. Start web server
cd web && npm run dev

# 5. Open browser to: http://localhost:5173/b/<TOKEN>

# 6. Check browser console for errors
```

## Expected Behavior

When you open the BOR page with a valid token:

1. Page loads without errors
2. Shows "Board of Review" header
3. Shows scout name "John S."
4. Shows form with date, time, location, attendees
5. Shows privacy note

When you open the BOR page with an invalid token:

1. Shows "Link not valid" error message
2. Form is hidden

## Still Having Issues?

If you're still getting "Link not valid" errors:

1. **Copy the exact token** from the setup-test-data output
2. **Make sure you're using the correct URL format**: `http://localhost:5173/b/<TOKEN>`
3. **Check the browser console** for any error messages
4. **Verify the token works with curl** first
5. **Try a fresh token** from a new setup-test-data run

The token should be 43 characters long and contain only letters, numbers, underscores, and hyphens.