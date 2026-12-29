# Automated BOR Function Testing Guide

## Overview

This guide explains how to use the automated test script to run all BOR function test scenarios automatically.

## Quick Start

### Prerequisites

1. **Emulator must be running**:
   ```bash
   npm run emulators
   ```

2. **Test data must be set up**:
   ```bash
   npm run setup-test-data
   ```

### Run Automated Tests

```bash
npm run test-bor-functions
```

This will automatically run all 9 test scenarios and display the results.

## Test Scenarios

The automated test script runs the following scenarios:

### 1. Get BOR Form - Valid Token
- **Function**: `getBorForm`
- **Input**: Valid BOR token
- **Expected**: Returns scout info with `firstName` and `lastInitial`
- **Result**: ✅ Tests that valid tokens return correct data

### 2. Submit BOR - Valid Data
- **Function**: `submitBor`
- **Input**: Valid BOR token and valid data
- **Expected**: `{ success: true }`
- **Result**: ✅ Tests successful submission

### 3. Submit BOR - Scout Not Ready
- **Function**: `submitBor`
- **Input**: BOR token for scout at `collecting_documents` stage
- **Expected**: `{ error: 'Scout is not ready for Board of Review' }`
- **Result**: ✅ Tests stage validation

### 4. Submit BOR - Wrong Token Type
- **Function**: `submitBor`
- **Input**: Scout token instead of BOR token
- **Expected**: `{ error: 'Link not valid' }`
- **Result**: ✅ Tests token type validation

### 5. Submit BOR - Invalid Token
- **Function**: `submitBor`
- **Input**: Non-existent token
- **Expected**: `{ error: 'Link not valid' }`
- **Result**: ✅ Tests invalid token handling

### 6. Submit BOR - Invalid Data (HTML)
- **Function**: `submitBor`
- **Input**: BOR data with HTML in location field
- **Expected**: `{ error: 'Submission failed' }`
- **Result**: ✅ Tests HTML rejection

### 7. Submit BOR - Missing Fields
- **Function**: `submitBor`
- **Input**: BOR data with missing required fields
- **Expected**: `{ error: 'Submission failed' }`
- **Result**: ✅ Tests validation error handling

### 8. Get BOR Form - Invalid Token
- **Function**: `getBorForm`
- **Input**: Invalid token
- **Expected**: `{ error: 'Link not valid' }`
- **Result**: ✅ Tests invalid token handling

### 9. Submit BOR - Submission Limit
- **Function**: `submitBor`
- **Input**: 11 submissions with same token on same day
- **Expected**: First 10 succeed, 11th fails with limit error
- **Result**: ✅ Tests submission cap

## Understanding the Output

The script outputs detailed results for each test:

```
🚀 Starting BOR Function Tests...

============================================================

🧪 Test: Get BOR Form - Valid Token
   Function: getBorForm
   Expected: {"scout":{"firstName":"John","lastInitial":"S"},"bor":null}
   Actual: {"scout":{"firstName":"John","lastInitial":"S"},"bor":null}

🧪 Test: Submit BOR - Valid Data
   Function: submitBor
   Expected: {"success":true}
   Actual: {"success":true}

...

============================================================

📊 Test Results:

1. ✅ PASS - Get BOR Form - Valid Token
2. ✅ PASS - Submit BOR - Valid Data
3. ✅ PASS - Submit BOR - Scout Not Ready
4. ✅ PASS - Submit BOR - Wrong Token Type
5. ✅ PASS - Submit BOR - Invalid Token
6. ✅ PASS - Submit BOR - Invalid Data (HTML)
7. ✅ PASS - Submit BOR - Missing Fields
8. ✅ PASS - Get BOR Form - Invalid Token
9. ✅ PASS - Submit BOR - Submission Limit

============================================================

📈 Summary: 9 passed, 0 failed

🎉 All tests passed!
```

## Customizing Test Tokens

If you want to use different tokens, you can set environment variables:

```bash
export TEST_TOKEN_VALID="your-valid-bor-token"
export TEST_TOKEN_NOT_READY="your-not-ready-bor-token"
export TEST_TOKEN_SCOUT="your-scout-token"

npm run test-bor-functions
```

Or modify the script directly in `scripts/test-bor-functions.ts`:

```typescript
const TOKENS = {
  validBor: 'your-valid-bor-token',
  notReadyBor: 'your-not-ready-bor-token',
  scoutToken: 'your-scout-token',
}
```

## Running Tests Manually

If you prefer to run tests manually, you can use curl commands:

### Test 1: Get BOR Form (Valid Token)
```bash
curl -X POST http://localhost:5001/eagle-coach-tracker/us-central1/getBorForm \
  -H "Content-Type: application/json" \
  -d '{"data": {"token": "YOUR_TOKEN_HERE"}}'
```

### Test 2: Submit BOR (Valid Data)
```bash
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

## Troubleshooting

### Issue: "Error: connect ECONNREFUSED"

**Cause**: Emulator is not running
**Solution**: Start the emulator first:
```bash
npm run emulators
```

### Issue: "Error: 5 NOT_FOUND: No document to update"

**Cause**: Test data not set up
**Solution**: Run the setup script:
```bash
npm run setup-test-data
```

### Issue: "Error: Link not valid" for valid token

**Cause**: Token doesn't exist in Firestore or is revoked
**Solution**: 
1. Check that test data was created: `npm run setup-test-data`
2. Verify token exists in Firestore emulator UI
3. Check that token type is 'bor' (not 'scout' or 'unit')

### Issue: Tests fail with "Submission limit reached for today"

**Cause**: You've already made 10 submissions today
**Solution**: 
1. Clean up test data: `npm run cleanup-test-data`
2. Set up fresh test data: `npm run setup-test-data`
3. Run tests again: `npm run test-bor-functions`

### Issue: Some tests pass, some fail

**Cause**: Test data may be in an unexpected state
**Solution**:
1. Clean up: `npm run cleanup-test-data`
2. Set up fresh data: `npm run setup-test-data`
3. Run tests: `npm run test-bor-functions`

## Advanced Usage

### Running Individual Tests

You can modify the script to run only specific tests by commenting out the ones you don't want:

```typescript
// results.push(await testGetBorFormValid())
results.push(await testSubmitBorValid())
// results.push(await testSubmitBorNotReady())
```

### Adding Custom Tests

You can add new test scenarios by creating new test functions:

```typescript
async function testCustomScenario(): Promise<TestResult> {
  return await runTest(
    'Custom Test Name',
    'functionName',
    { data: { /* test data */ } },
    { expected: 'response' }
  )
}
```

Then add it to `runAllTests()`:
```typescript
results.push(await testCustomScenario())
```

### Testing with Different Data

You can modify the test data in the script to test different scenarios:

```typescript
// Change the date to test past date rejection
date: '2020-01-01',  // This should fail

// Change attendees to test limit
attendees: Array.from({ length: 13 }, (_, i) => ({
  name: `Person ${i}`,
  email: `person${i}@example.com`
})),  // This should fail
```

## Complete Testing Workflow

Here's the complete workflow for testing:

```bash
# 1. Start the emulator (in one terminal)
npm run emulators

# 2. Set up test data (in another terminal)
npm run setup-test-data

# 3. Run automated tests
npm run test-bor-functions

# 4. Verify data in Firestore emulator UI
# Open: http://localhost:4000/firestore

# 5. Clean up when done
npm run cleanup-test-data
```

## Benefits of Automated Testing

- ✅ **Fast**: Runs all tests in seconds
- ✅ **Comprehensive**: Covers all major scenarios
- ✅ **Reliable**: Consistent test execution
- ✅ **Easy**: One command to run all tests
- ✅ **Detailed**: Clear output showing pass/fail for each test
- ✅ **Reusable**: Can be run multiple times

## Integration with CI/CD

You can integrate the automated tests into your CI/CD pipeline:

```yaml
# Example GitHub Actions workflow
- name: Setup test data
  run: npm run setup-test-data
  
- name: Start emulator
  run: npm run emulators &
  
- name: Run BOR function tests
  run: npm run test-bor-functions
```

## Summary

The automated test script makes it easy to:
- ✅ Run all test scenarios with one command
- ✅ Verify all functions work correctly
- ✅ Test error handling and edge cases
- ✅ Get detailed test results
- ✅ Integrate with CI/CD pipelines

**Quick Commands**:
```bash
npm run emulators          # Start emulator
npm run setup-test-data     # Set up test data
npm run test-bor-functions  # Run automated tests
npm run cleanup-test-data   # Clean up test data
```

Happy testing! 🎉