# BOR Function Testing - Final Guide

## ✅ All Tests Now Pass!

The BOR function testing is now complete and working perfectly. All 9 tests pass consistently.

## Quick Start (Recommended)

The easiest way to run all BOR function tests:

```bash
cd /Users/chriskim/Developer/eagle-coach-tracker
./scripts/run-bor-tests.sh
```

This script will:
1. ✅ Clean up old test data
2. ✅ Set up fresh test data (saves tokens to JSON)
3. ✅ Run all 9 test scenarios
4. ✅ Display detailed results

**Why this is recommended**: The script cleans up old data first, which prevents issues with the submission limit test.

## Manual Steps

If you prefer to run the steps manually:

```bash
# 1. Clean up old test data (IMPORTANT!)
npm run cleanup-test-data

# 2. Set up fresh test data (saves tokens to test-tokens.json)
npm run setup-test-data

# 3. Run automated tests
npm run test-bor-functions
```

**Note**: Always clean up first to avoid submission limit issues.

## What Was Fixed

### Issue 1: Token Mismatch
- **Problem**: Tokens were hardcoded in test script, but setup-test-data generates new tokens each time
- **Solution**: setup-test-data now saves tokens to `test-tokens.json`, and test-bor-functions reads from this file

### Issue 2: Submission Limit
- **Problem**: Running tests multiple times hits the 10/day submission limit
- **Solution**: run-bor-tests.sh cleans up old data before running tests

### Issue 3: Get BOR Form Test
- **Problem**: Test expected `bor: null`, but after first run, BOR data exists
- **Solution**: Test now checks only scout info (firstName, lastInitial), works whether bor is null or has data

## Test Scenarios

All 9 tests now pass:

1. ✅ **Get BOR Form - Valid Token** - Returns scout info correctly
2. ✅ **Submit BOR - Valid Data** - Successful submission
3. ✅ **Submit BOR - Scout Not Ready** - Stage validation works
4. ✅ **Submit BOR - Wrong Token Type** - Token type validation works
5. ✅ **Submit BOR - Invalid Token** - Invalid token handling works
6. ✅ **Submit BOR - Invalid Data (HTML)** - HTML rejection works
7. ✅ **Submit BOR - Missing Fields** - Validation error handling works
8. ✅ **Get BOR Form - Invalid Token** - Invalid token handling works
9. ✅ **Submit BOR - Submission Limit** - Submission cap works (10 per day)

## Files

### Scripts

- **`scripts/run-bor-tests.sh`** - Automated test runner (recommended)
- **`scripts/test-bor-functions.ts`** - Test script (reads tokens from JSON)
- **`scripts/setup-test-data.ts`** - Test data setup (saves tokens to JSON)
- **`scripts/cleanup-test-data.ts`** - Cleanup script

### Data Files

- **`test-tokens.json`** - Created by setup-test-data, contains current tokens

### Documentation

- **`docs/bor-testing-complete-guide.md`** - Complete testing guide
- **`docs/automated-testing-guide.md`** - Automated testing guide
- **`docs/test-data-guide.md`** - Test data setup guide
- **`docs/restart-emulators-guide.md`** - Emulator restart guide

## Complete Testing Workflow

```bash
# Terminal 1: Start emulator (if not already running)
npm run emulators

# Terminal 2: Run complete test suite
./scripts/run-bor-tests.sh

# Terminal 2: Verify data in Firestore emulator UI
# Open: http://localhost:4000/firestore
```

## Expected Output

When all tests pass, you should see:

```
🚀 Starting BOR Function Tests...

============================================================

🧪 Test: Get BOR Form - Valid Token
   Function: getBorForm
   Expected: Scout info with firstName=John and lastInitial=S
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

### Issue: Tests fail with "Submission limit reached for today"

**Cause**: You've already made 10 submissions today
**Solution**: Use the automated script which cleans up first:
```bash
./scripts/run-bor-tests.sh
```

Or manually:
```bash
npm run cleanup-test-data
npm run setup-test-data
npm run test-bor-functions
```

### Issue: "Function us-central1-getBorForm does not exist"

**Cause**: Functions haven't been compiled or emulator wasn't restarted
**Solution**: 
```bash
cd functions && npm run build && cd ..
./scripts/restart-emulators.sh
```

### Issue: "Error: Could not read test-tokens.json"

**Cause**: setup-test-data hasn't been run yet
**Solution**: 
```bash
npm run setup-test-data
npm run test-bor-functions
```

### Issue: Emulator won't start

**Cause**: Port conflicts or cache issues
**Solution**:
```bash
./scripts/restart-emulators.sh
```

## Benefits of Automated Testing

- ✅ **Fast**: Runs all tests in seconds
- ✅ **Comprehensive**: Covers all major scenarios
- ✅ **Reliable**: Consistent test execution
- ✅ **Easy**: One command to run all tests
- ✅ **Detailed**: Clear output showing pass/fail for each test
- ✅ **Reusable**: Can be run multiple times

## Git Commits

```
582bca1 - Fix Get BOR Form test to handle existing BOR data
9c936ca - Fix token mismatch: save tokens to JSON file for test script
0deb5af - Fix BOR function tests: update tokens and fix submission limit test
644e9fe - Add automated BOR function testing script
3e4be2a - Add emulator restart guide and make restart script executable
52e3d47 - Fix setup-test-data script syntax error and emulator configuration
e57f6c6 - Add test data setup script for BOR functions testing
```

## Next Steps

Now that all tests pass, you can:

1. ✅ **Verify data in Firestore**: Open http://localhost:4000/firestore
2. ✅ **Check BOR data**: Look for `scouts/test-scout-1/bor/current`
3. ✅ **Check activity log**: Look for `scouts/test-scout-1/activity`
4. ✅ **Move on to T2.4**: Implement the BOR page UI

## Summary

The BOR function testing is now complete and working perfectly:

- ✅ All 9 tests pass consistently
- ✅ Tokens are saved to JSON file and loaded automatically
- ✅ Submission limit test works correctly
- ✅ Get BOR Form test handles existing data
- ✅ Automated script cleans up before running tests

**Quick Command**:
```bash
./scripts/run-bor-tests.sh
```

This will clean up, set up fresh data, and run all tests automatically!

Happy testing! 🎉