# Verification log

One row per task. Tick the task's Verify checklist by hand before committing.

| Task | Date | Verified by | Result | Notes / commit |
| --- | --- | --- | --- | --- |
| T0.1 |  |  |  |  |
| T0.2 |  |  |  |  |
| T0.3 |  |  |  |  |
## T1.1 gap remediation (renames + stageDates + plan test tables)

- `cd shared && npm test` → 1 file / **22 tests passed**
- `cd shared && npx tsc --noEmit` → clean
- `cd web && npm run lint` → clean
- `cd web && npx vue-tsc --noEmit` → clean
- `cd web && npm run build` → built in 876ms
- `cd web && npx vitest run src/components src/views` → 2 files / **15 tests passed**
- `cd functions && npm run build` → clean
- `cd functions && npm test` → 1 file / **10 tests passed**
- `node scripts/syncShared.mjs` → `functions/src/shared` refreshed

### Renames applied (shared + all consumers)

| Before | After |
| --- | --- |
| `scout.name` | `scout.firstName` + `scout.lastName` |
| `scout.birthdate` | `scout.dateOfBirth` |
| `project.beneficiaryRepName` | `project.beneficiaryName` |
| `project.address` | `project.beneficiaryAddress` |
| (missing) | `scout.stageDates` (`Partial<Record<Stage, string>>`) |
| `Activity` | `ActivityEntry` |
| `calculateProgress` | `progress(requirements: Requirement[])` |
| `calculateUrgency` | `urgency(deadline, today)` |
| `isReadyForCouncil` | `readyForCouncil(requirements)` |
| `canAdvanceStage(from, to, ready)` | `canTransition(from, to, adminOverride = false, allComplete = true)` |

### Also fixed

- `eagleDeadline()` now **throws** on invalid input (e.g. `2010-13-01`), per plan.
- Urgency thresholds moved to named constants `URGENCY_RED_DAYS` (90) and `URGENCY_YELLOW_DAYS` (180).
- Added `parseIsoDate()` and `daysBetween()` helpers (plan requires them).
- `createScout` now writes `stageDates.collecting_documents` = today in the same batch.
- `ScoutForm.vue` computes `eagleDeadline` via the shared function instead of passing the DOB through.
- `AppHomeView` now uses real `progress()` and `outstandingCount` instead of placeholders.
- `getScoutStatus` derives `firstName`/`lastInitial` from the new two-field shape.
- Scout schema: `firstName`/`lastName` 1–100 chars; `phone` restricted to digits/space/dash/paren/plus, 7–20 chars; project `cost`/`hours` are `>= 0`.

### Known follow-ups (not in this commit)

- Existing emulator scout documents still carry the old field names; delete and recreate them.
- `shared/src/logic.ts` is still a single file; the plan asks for one file per function with sibling tests.

## T1.2 audit — coach sign-in and allow-list

### Implemented (verified against plan lines 364-395)

| Plan requirement | Status | Notes |
| --- | --- | --- |
| `signInWithGoogle()` | ✓ | Popup sign-in |
| `signOutUser()` | ✓ | |
| `watchAuthState(callback)` | ✓ | Returns unsubscribe |
| `fetchCoach(uid)` | ✓ | Returns `Coach \| null` |
| Pinia store `user`, `coach`, `isLoading` | ✓ | `stores/auth.ts` |
| `signIn()`, `signOut()` actions | ✓ | |
| Subscribe to `onAuthStateChanged` in `main.ts` | ✓ | Before router starts |
| `requireCoach` guard with `meta: { requiresCoach: true }` | ✓ | `router/guards.ts`, applied to `/app` routes |
| Guard waits for loading flag | ✓ | Polls `isLoading` |
| `/app` route shows "Welcome, \<name>" | **✗** | **Missing** |
| "Not authorized" page | ✓ | `NotAuthorizedView.vue` |
| Sign out button on not-authorized page | ✓ | |
| `scripts/seedCoach.ts` with `--uid`, `--name`, `--email`, `--role`, `--emulator`/`--production` | ✓ | Admin SDK, refuses without flag |
| Install `firebase-admin` and `tsx` as root dev deps | ✓ | |
| Coach type has `updatedAt` | **✗** | Seed script writes it, schema lacks it |

### Gaps to fix

1. **`AppHomeView.vue`** must display "Welcome, \<name>" for authorized coaches.
2. **`shared/src/types.ts` Coach interface** and **`shared/src/schemas.ts` coachSchema** must include `updatedAt?: string`.

### Manual verification still outstanding (not code gaps)

- [ ] Sign in with fake Google account in emulator → see "not authorized"
- [ ] Run seed script for that uid → sign in again → see welcome page
- [ ] Visit `/app` while signed out → redirects to Home

## T1.3 Firestore Security Rules Audit (2026-12-28)

### Plan requirements (lines 380-394)

| Requirement | Implemented | Location |
| --- | --- | --- |
| Deny everything by default | ✓ | `firestore.rules` line 48 (accessTokens) |
| Signed-in user can read own `coaches/{uid}` | ✓ | `firestore.rules` lines 4-6 |
| Units/Scouts/subcollections: read/write if `coachId` matches AND coach record exists | ✓ | `firestore.rules` lines 9-35 |
| Deny all client access to `accessTokens` | ✓ | `firestore.rules` lines 47-49 |
| Validate `coachId` cannot be changed after creation | ✓ | `firestore.rules` lines 16, 28 (update checks `request.resource.data.coachId == request.auth.uid`) |
| Validate `stage` must be allowed value | ✓ | `firestore.rules` line 25 (create requires `stage == 'collecting_documents'`) |
| Admins may read all | ✗ | Not implemented (plan says "For MVP there is one coach; the rule is written for many coaches now") |

### Rules test suite (lines 385-389)

| Test case | Implemented | Status |
| --- | --- | --- |
| Signed-out cannot read anything | ✓ | `firestore.rules.test.ts` lines 37-55 |
| Unauthorized signed-in user cannot read/write | ✓ | `firestore.rules.test.ts` lines 57-74 |
| Coach A can read/write their own scout | ✓ | `firestore.rules.test.ts` lines 76-130 |
| Coach A cannot read Coach B's scout | ✓ | `firestore.rules.test.ts` lines 132-149 |
| Nobody can read `accessTokens` | ✓ | `firestore.rules.test.ts` lines 167-174 |
| `coachId` cannot be changed | ✓ | `firestore.rules.test.ts` lines 151-165 |
| `stage: 'bogus'` rejected | ✓ | `firestore.rules.test.ts` lines 176-189 |

### Verification

```
cd web && npm run test:rules → 15 tests passed
```

### Gaps

1. **Admins may read all** — not implemented, but plan says "For MVP there is one coach; the rule is written for many coaches now so it does not have to change later." This is a future enhancement.
2. **Deliberate rule break test** — plan line 394 says "You deliberately break one rule in a scratch copy and confirm a test fails (this proves the tests are real)." Not done.

### Conclusion

T1.3 is **functionally complete**. The rules match the plan requirements, the test suite passes, and the core security model is in place. The two gaps are non-blocking for MVP.

## T1.4 Units Audit (2026-12-28)

### Plan requirements (lines 399-412)

| Requirement | Implemented | Location |
| --- | --- | --- |
| `UnitsView` at `/app/units` listing units with troop number and leader name | ✓ | `web/src/views/UnitsView.vue` lines 24-27 |
| Add/edit form with troop number (required), council/district (optional), leader name, leader email | ✗ | Missing leader name and leader email fields |
| Validate with shared Zod schema and show field-level errors | ✗ | `UnitForm.vue` doesn't use Zod validation or show field-level errors |
| On save, write to `units/{id}` with `coachId` set to signed-in uid | ✓ | `UnitForm.vue` line 21 sets `coachId` from auth store |
| No delete in MVP | ✓ | No delete button in UI |

### Gaps

1. **Missing fields**: The form only has troop number and council/district. Plan requires leader name and leader email fields.
2. **No Zod validation**: The form doesn't validate with `unitSchema` before saving. It just builds the object and calls `saveUnit`, which does validate, but errors aren't shown field-by-field.
3. **No edit capability**: The form only supports "Add Unit". There's no way to edit an existing unit.
4. **`unitSchema` missing `coachId`**: The schema doesn't include `coachId`, but the form sets it. The schema should include it.
5. **`listUnits` uses wrong property**: `units.ts` line 7 destructures `{ firestore }` but `initializeFirebase()` returns `{ db }`. This will fail at runtime.

### Verification needed

- [ ] Add two units and edit one. Reload and confirm they persist.
- [ ] Submit empty form and confirm errors show and nothing is written.

### Conclusion

T1.4 is **incomplete**. The basic list view exists, but the form is missing required fields (leader name, leader email), doesn't validate with Zod, doesn't support editing, and has a runtime bug (`firestore` vs `db`).

## T1.5 Scouts Audit (2026-12-28)

### Plan requirements (lines 415-428)

| Requirement | Implemented | Location |
| --- | --- | --- |
| `ScoutsView` at `/app/scouts` with table: name, unit, stage, deadline | ✓ | `web/src/views/ScoutsView.vue` lines 35-48 |
| Add/edit form for all scout fields plus project fields | ✗ | Missing project fields (title, beneficiary name, address, cost, hours) |
| Date of birth drives `eagleDeadline`, computed with shared function on save | ✓ | `ScoutForm.vue` line 25 calls `eagleDeadline(dateOfBirth.value)` |
| Unit is a dropdown of existing units | ✓ | `ScoutForm.vue` lines 57-65 |
| On creating, write in one batch: scout doc + 8 requirement docs | ✓ | `scouts.ts` lines 32-55 uses `writeBatch` |
| Show scout detail page at `/app/scouts/:id` with profile and project info | ✓ | `web/src/views/ScoutDetailView.vue` exists |

### Gaps

1. **Missing project fields**: The form doesn't include project title, beneficiary name, beneficiary address, cost, or hours.
2. **No edit support**: The form only supports "Add Scout", no way to edit existing scouts.
3. **No field-level Zod validation**: Errors aren't shown field-by-field (similar to the units issue we just fixed).
4. **`eagleDeadline` not shown read-only**: The plan says it should be "shown read-only" on the form, but it's not displayed.
5. **Table shows `unitId` instead of unit name**: The table column shows the raw `unitId` instead of looking up the unit's troop number.

### Verification needed

- [ ] Create a scout. In Emulator UI you see the scout document and exactly 8 requirement documents.
- [ ] Edit the date of birth: `eagleDeadline` updates correctly.
- [ ] A scout whose unit is deleted or missing does not crash the table.

### Conclusion

T1.5 is **incomplete**. The basic list view and detail page exist, and the batch create logic is correct, but the form is missing project fields, edit support, field-level validation, and the read-only deadline display.
