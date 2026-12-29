# BOR Function Testing - Complete Guide

## Quick Start (Recommended)

The easiest way to run all BOR function tests:

```bash
cd /Users/chriskim/Developer/eagle-coach-tracker
./scripts/run-bor-tests.sh
```

This script will:
1. ✅ Clean up old test data
2. ✅ Set up fresh test data
3. ✅ Run all 9 test scenarios
4. ✅ Display detailed results

## Manual Steps

If you prefer to run the steps manually:

```bash
# 1. Clean up old test data
npm run cleanup-test-data

# 2. Set up fresh test data
npm run setup-test-data

# 3. Run automated tests
npm run test-bor-functions
```

## Why Clean Up First?

The submission limit test checks that you can only submit 10 times per day per token. If you've already made submissions in a previous test run, you'll hit the limit and subsequent tests will fail.

**Solution**: Always clean up and set up fresh data before running tests.

## Test Scenarios

The automated test script runs 9 scenarios:

1. ✅ **Get BOR Form - Valid Token** - Returns scout info correctly
2. ✅ **Submit BOR - Valid Data** - Successful submission
3. ✅ **Submit BOR - Scout Not Ready** - Stage validation works
4. ✅ **Submit BOR - Wrong Token Type** - Token type validation works
5. ✅ **Submit BOR - Invalid Token** - Invalid token handling works
6. ✅ **Submit BOR - Invalid Data (HTML)** - HTML rejection works
7. ✅ **Submit BOR - Missing Fields** - Validation error handling works
8. ✅ **Get BOR Form - Invalid Token** - Invalid token handling works
9. ✅ **Submit BOR - Submission Limit** - Submission cap works (10 per day)

## Expected Output

When all tests pass, you should see:

```
🚀 Starting BOR Function Tests...

============================================================

🧪 Test: Get BOR Form - Valid Token
   Function: getBorForm
   Expected: {"scout":{"firstName":"John","lastInitial":"S"},"bor":null}
   Actual: {"scout":{"firstName":"John","lastInitial":"S"},"bor":null}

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

## Troubleshooting

### Issue: "Function us-central1-getBorForm does not exist"

**Cause**: Functions haven't been compiled or emulator wasn't restarted
**Solution**: 
```bash
cd functions && npm run build && cd ..
./scripts/restart-emulators.sh
```

### Issue: Tests fail with "Submission limit reached for today"

**Cause**: You've already made 10 submissions today
**Solution**: 
```bash
npm run cleanup-test-data
npm run setup-test-data
npm run test-bor-functions
```

Or use the automated script:
```bash
./scripts/run-bor-tests.sh
```

### Issue: "Error: Link not valid" for valid token

**Cause**: Tokens in the test script don't match the actual tokens
**Solution**: The tokens are updated automatically when you run `setup-test-data`. Just make sure you're using the latest tokens.

### Issue: Emulator won't start

**Cause**: Port conflicts or cache issues
**Solution**:
```bash
./scripts/restart-emulators.sh
```

## Complete Testing Workflow

Here's the complete workflow:

```bash
# Terminal 1: Start emulator (if not already running)
npm run emulators

# Terminal 2: Run complete test suite
./scripts/run-bor-tests.sh

# Terminal 2: Verify data in Firestore emulator UI
# Open: http://localhost:4000/firestore
```

## Files

### Scripts

- **`scripts/run-bor-tests.sh`** - Automated test runner (recommended)
- **`scripts/test-bor-functions.ts`** - Test script
- **`scripts/setup-test-data.ts`** - Test data setup
- **`scripts/restart-emulators.sh`** - Emulator restart script

### Commands

- **`npm run setup-test-data`** - Set up test data
- **`npm run cleanup-test-data`** - Clean up test data
- **`npm run test-bor-functions`** - Run tests
- **`npm run emulators`** - Start emulator

## Benefits of Automated Testing

- ✅ **Fast**: Runs all tests in seconds
- ✅ **Comprehensive**: Covers all major scenarios
- ✅ **Reliable**: Consistent test execution
- ✅ **Easy**: One command to run all tests
- ✅ **Detailed**: Clear output showing pass/fail for each test
- ✅ **Reusable**: Can be run multiple times

## Next Steps

Once all tests pass:

1. ✅ **Verify data in Firestore**: Open http://localhost:4000/firestore
2. ✅ **Check BOR data**: Look for `scouts/test-scout-1/bor/current`
3. ✅ **Check activity log**: Look for `scouts/test-scout-1/activity`
4. ✅ **Move on to T2.4**: Implement the BOR page UI

## Summary

The automated testing script makes it easy to:
- ✅ Run all test scenarios with one command
- ✅ Verify all functions work correctly
- ✅ Test error handling and edge cases
- ✅ Get detailed test results
- ✅ Integrate with CI/CD pipelines

**Quick Command**:
```bash
./scripts/run-bor-tests.sh
```

This will clean up, set up fresh data, and run all tests automatically!

Happy testing! 🎉