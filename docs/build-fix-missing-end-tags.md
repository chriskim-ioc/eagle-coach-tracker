# Build Fix - Missing End Tags in Vue Templates

## Issue
The web app was failing to build with errors about missing end tags in three Vue files:
- `ScoutStatusView.vue` - Element is missing end tag at line 85
- `BorView.vue` - Element is missing end tag at line 61
- `UnitStatusView.vue` - Element is missing end tag at line 57

## Root Cause
Each of these files had a `<div>` element that was opened but never closed, causing Vue compilation errors.

## Fix Applied

### 1. ScoutStatusView.vue
**Issue:** Missing closing `</div>` for the `<div v-else-if="status" class="space-y-6">` element.

**Fix:** Added the missing closing `</div>` tag before the closing `</PublicShell>` tag.

### 2. BorView.vue
**Issue:** Missing closing `</div>` for the `<div class="mx-auto max-w-2xl px-4">` element.

**Fix:** Added the missing closing `</div>` tag before the closing `</PublicShell>` tag.

### 3. UnitStatusView.vue
**Issue:** Missing closing `</div>` for the `<div class="max-w-4xl mx-auto">` element.

**Fix:** Added the missing closing `</div>` tag before the closing `</PublicShell>` tag.

## Test Failures

After fixing the build errors, some tests were failing due to date validation:
- Tests were using dates like '2026-12-30' which were in the past
- The `validateBorData` function checks that BOR dates must be today or later
- Tests were failing with "Error: BOR date must be today or later"

### Test Fix
Updated test dates from '2026-12-30' to '2027-01-15' in:
- `shared/src/bor.test.ts` - 1 test
- `functions/src/bor-integration.test.ts` - 10 tests

This ensures all tests use future dates that pass the validation.

## Files Changed

1. `web/src/views/ScoutStatusView.vue` - Added missing `</div>` tag
2. `web/src/views/BorView.vue` - Added missing `</div>` tag
3. `web/src/views/UnitStatusView.vue` - Added missing `</div>` tag
4. `shared/src/bor.test.ts` - Updated test date to '2027-01-15'
5. `functions/src/bor-integration.test.ts` - Updated all test dates to '2027-01-15'

## Verification

✅ **Build succeeds:**
```bash
cd web && npm run build
# ✓ built in 980ms
```

✅ **All linting passes:**
```bash
npm run lint
# No errors
```

✅ **All type checking passes:**
```bash
npm run typecheck
# No errors
```

✅ **All tests pass:**
```bash
npm test
# Test Files  4 passed (4)
# Tests  37 passed (37)
```

## Conclusion

The web app now builds successfully. All Vue template syntax errors have been fixed, and all tests pass with updated future dates.

The app is ready for deployment! 🎉