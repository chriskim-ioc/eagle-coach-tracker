# BOR Page Testing - Quick Reference

## The Issue

You were using the **scout token** (wrong type) instead of a **BOR token**. The setup script creates three tokens:

1. **Scout ready for BOR** - This is a BOR token (type: 'bor') ✓ USE THIS ONE
2. **Scout not ready** - This is a BOR token (type: 'bor') ✓ USE THIS ONE  
3. **Scout token (wrong type)** - This is a scout token (type: 'scout') ✗ DO NOT USE FOR BOR PAGE

## Current Tokens

Check the current tokens by running:

```bash
cat test-tokens.json
```

Or use this command to get just the valid BOR token:

```bash
cat test-tokens.json | jq -r '.validBor'
```

## URLs to Use

### For scout ready for BOR (John Smith):
```
http://localhost:5173/b/<validBor_token>
```

Example:
```
http://localhost:5173/b/FzMAG2AF5ete4DHwT2V_6g4w4I5Kri-u1qJ_iILsvN8
```

### For scout not ready (Jane Doe):
```
http://localhost:5173/b/<notReadyBor_token>
```

Example:
```
http://localhost:5173/b/UhAT7BhA-lJ_9-gQlKYtijqaZsV2tfbw0ZwLuFArZ-k
```

### DO NOT USE the scout token:
```
http://localhost:5173/b/<scoutToken>  # This will show "Link not valid"
```

## Quick Test Script

Run this to get the correct URLs:

```bash
cd /Users/chriskim/Developer/eagle-coach-tracker

# Get tokens
VALID_BOR=$(cat test-tokens.json | jq -r '.validBor')
NOT_READY=$(cat test-tokens.json | jq -r '.notReadyBor')

echo "=== BOR Page URLs ==="
echo ""
echo "Scout ready for BOR (John Smith):"
echo "  http://localhost:5173/b/$VALID_BOR"
echo ""
echo "Scout not ready (Jane Doe):"
echo "  http://localhost:5173/b/$NOT_READY"
echo ""
echo "Copy one of these URLs and open it in your browser!"
```

## Step-by-Step Testing

1. **Start the emulator** (if not running):
   ```bash
   npm run emulators
   ```

2. **Set up test data**:
   ```bash
   npm run setup-test-data
   ```

3. **Get the valid BOR token**:
   ```bash
   cat test-tokens.json | jq -r '.validBor'
   ```

4. **Start the web server**:
   ```bash
   cd web && npm run dev
   ```

5. **Open the BOR page in your browser**:
   ```
   http://localhost:5173/b/<TOKEN_FROM_STEP_3>
   ```

6. **Test the form**:
   - Fill in date, time, location
   - Add an attendee
   - Click "Save Board of Review Details"
   - Should see success message

## What You Should See

When you open the BOR page with a valid token:

✅ Page loads successfully
✅ Shows "Board of Review" header
✅ Shows scout name "John S."
✅ Shows form with date, time, location, attendees
✅ Shows privacy note

When you open the BOR page with an invalid token (scout token):

❌ Shows "Link not valid" error message
❌ Form is hidden

## Summary

The issue was that you were using the **scout token** instead of a **BOR token**. 

**Use this token for testing:**
```
http://localhost:5173/b/FzMAG2AF5ete4DHwT2V_6g4w4I5Kri-u1qJ_iILsvN8
```

**Or get the current token:**
```bash
cat test-tokens.json | jq -r '.validBor'
```

The tokens change every time you run `setup-test-data`, so always check the current tokens before testing!