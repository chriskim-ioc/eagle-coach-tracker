# Test Data Setup Guide for BOR Functions

## Overview

This guide explains how to use the test data setup script to test the BOR (Board of Review) Cloud Functions.

## Quick Start

### 1. Set Up Test Data

```bash
cd /Users/chriskim/Developer/eagle-coach-tracker
npm run setup-test-data
```

This will create:
- 1 test coach
- 1 test unit (Troop 123)
- 2 test scouts (one ready for BOR, one not ready)
- 3 access tokens (2 BOR tokens, 1 scout token for testing)

The script will output the tokens you need for testing.

### 2. Start the Emulator

In a new terminal window:

```bash
cd /Users/chriskim/Developer/eagle-coach-tracker
npm run emulators
```

Wait for the emulator to start (you'll see "All emulators ready").

### 3. Test the Functions

Use the tokens provided by the setup script to test the functions with curl commands.

## Test Scenarios

### Scenario 1: Valid BOR Submission

**Test**: Submit valid BOR data for scout who is ready

```bash
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "token": "YOUR_BOR_TOKEN_HERE",
      "data": {
        "date": "2026-12-30",
        "time": "14:00",
        "location": "Scout Office, 123 Main St",
        "attendees": [
          {"name": "John Smith", "email": "john@example.com"},
          {"name": "Jane Doe", "email": "jane@example.com"}
        ],
        "outcome": "pending"
      }
    }
  }'
```

**Expected Response**:
```json
{
  "success": true
}
```

**Verify**:
1. Check Firestore emulator UI (http://localhost:4000/firestore)
2. Look for `scouts/test-scout-1/bor/current` document
3. Verify it contains the submitted data
4. Check `scouts/test-scout-1/activity` for activity entry
5. Verify scout stage was updated to `bor_scheduled`

### Scenario 2: Get BOR Form

**Test**: Get BOR form data with valid token

```bash
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/getBorForm \
  -H "Content-Type: application/json" \
  -d '{"data": {"token": "YOUR_BOR_TOKEN_HERE"}}'
```

**Expected Response**:
```json
{
  "scout": {
    "firstName": "John",
    "lastInitial": "S"
  },
  "bor": null
}
```

After submitting BOR data, this should return the submitted data.

### Scenario 3: Scout Not Ready for BOR

**Test**: Submit BOR data for scout who is not ready

```bash
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "token": "NOT_READY_TOKEN_HERE",
      "data": {
        "date": "2026-12-30",
        "time": "14:00",
        "location": "Scout Office",
        "attendees": [{"name": "Jane Doe", "email": "jane@example.com"}],
        "outcome": "pending"
      }
    }
  }'
```

**Expected Response**:
```json
{
  "error": "Scout is not ready for Board of Review"
}
```

### Scenario 4: Wrong Token Type

**Test**: Try to use a scout token with submitBor

```bash
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "token": "SCOUT_TOKEN_HERE",
      "data": {
        "date": "2026-12-30",
        "time": "14:00",
        "location": "Scout Office",
        "attendees": [{"name": "John Smith", "email": "john@example.com"}],
        "outcome": "pending"
      }
    }
  }'
```

**Expected Response**:
```json
{
  "error": "Link not valid"
}
```

### Scenario 5: Invalid Token

**Test**: Use an invalid token

```bash
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "token": "invalid-token-12345",
      "data": {
        "date": "2026-12-30",
        "time": "14:00",
        "location": "Scout Office",
        "attendees": [{"name": "John Smith", "email": "john@example.com"}],
        "outcome": "pending"
      }
    }
  }'
```

**Expected Response**:
```json
{
  "error": "Link not valid"
}
```

### Scenario 6: Invalid Data

**Test**: Submit invalid BOR data (e.g., HTML in location)

```bash
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "token": "YOUR_BOR_TOKEN_HERE",
      "data": {
        "date": "2026-12-30",
        "time": "14:00",
        "location": "<script>alert(\"xss\")</script>",
        "attendees": [{"name": "John Smith", "email": "john@example.com"}],
        "outcome": "pending"
      }
    }
  }'
```

**Expected Response**:
```json
{
  "error": "Submission failed"
}
```

### Scenario 7: Submission Limit

**Test**: Submit more than 10 times with same token on same day

Run the submitBor command 11 times with the same token. The 11th submission should fail:

**Expected Response** (on 11th submission):
```json
{
  "error": "Submission limit reached for today"
}
```

### Scenario 8: Outcome Already Decided

**Test**: Try to submit BOR data when outcome is already decided

1. First, submit BOR data (this sets outcome to "pending")
2. Then, manually update the BOR document in Firestore to set outcome to "passed"
3. Try to submit again

**Expected Response**:
```json
{
  "error": "BOR outcome already decided"
}
```

## Using the Firestore Emulator UI

1. Open http://localhost:4000/firestore in your browser
2. Explore the collections:
   - `coaches` - Test coach
   - `units` - Test unit (Troop 123)
   - `scouts` - Test scouts
   - `accessTokens` - Token hashes
   - `scouts/test-scout-1/bor/current` - BOR data (after submission)
   - `scouts/test-scout-1/activity` - Activity log
   - `borSubmissions` - Submission tracking

## Cleanup

After testing, clean up the test data:

```bash
npm run cleanup-test-data
```

This will delete:
- Test coach
- Test unit
- Test scouts
- All access tokens
- All BOR submissions

## Troubleshooting

### Issue: "Error: Cannot find module 'firebase-admin/app'"

**Solution**: Make sure you're running the script from the project root directory:
```bash
cd /Users/chriskim/Developer/eagle-coach-tracker
npm run setup-test-data
```

### Issue: "Error: connect ECONNREFUSED 127.0.0.1:8080"

**Solution**: The emulator is not running. Start it first:
```bash
npm run emulators
```

### Issue: "Error: 5 NOT_FOUND: No document to update"

**Solution**: The scout document doesn't exist. Run the setup script again:
```bash
npm run setup-test-data
```

### Issue: "Error: Link not valid" when using valid token

**Solution**: 
1. Make sure the emulator is running
2. Check that the token was created correctly
3. Verify the token hash matches the document ID in Firestore
4. Check that the token type is 'bor' (not 'scout' or 'unit')

### Issue: Functions not responding

**Solution**: 
1. Check that the emulator is running
2. Verify the functions are deployed to the emulator
3. Check the emulator logs for errors
4. Restart the emulator: `npm run emulators`

## Advanced Testing

### Testing with Multiple Requests

You can test throttling by making multiple failed requests:

```bash
# Make 5 failed requests
for i in {1..5}; do
  curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/getBorForm \
    -H "Content-Type: application/json" \
    -d '{"data": {"token": "invalid-token"}}'
  echo ""
done

# The 6th request should be throttled
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/getBorForm \
  -H "Content-Type: application/json" \
  -d '{"data": {"token": "invalid-token"}}'
```

### Testing Submission Cap

```bash
# Submit 10 times (should all succeed)
for i in {1..10}; do
  curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \
    -H "Content-Type: application/json" \
    -d '{
      "data": {
        "token": "YOUR_TOKEN_HERE",
        "data": {
          "date": "2026-12-30",
          "time": "14:00",
          "location": "Scout Office",
          "attendees": [{"name": "John Smith", "email": "john@example.com"}],
          "outcome": "pending"
        }
      }
    }'
  echo ""
done

# 11th submission should fail
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/submitBor \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "token": "YOUR_TOKEN_HERE",
      "data": {
        "date": "2026-12-30",
        "time": "14:00",
        "location": "Scout Office",
        "attendees": [{"name": "John Smith", "email": "john@example.com"}],
        "outcome": "pending"
      }
    }
  }'
```

## Summary

The test data setup script makes it easy to:
- ✅ Create test data quickly
- ✅ Generate valid tokens for testing
- ✅ Test all error scenarios
- ✅ Verify data is written correctly
- ✅ Clean up after testing

**Quick Commands**:
```bash
npm run setup-test-data     # Set up test data
npm run cleanup-test-data   # Clean up test data
npm run emulators          # Start emulator
```

**Next Steps**:
1. Run `npm run setup-test-data` to create test data
2. Start the emulator with `npm run emulators`
3. Use the provided tokens to test the functions
4. Verify data in Firestore emulator UI
5. Clean up with `npm run cleanup-test-data` when done

Happy testing! 🎉