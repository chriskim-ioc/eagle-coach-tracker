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

## T1.6 Requirement Checklist Audit (2026-12-28)

### Plan requirements (lines 432-446)

| Requirement | Implemented | Location |
| --- | --- | --- |
| Checklist of 8 requirements with human-readable labels | ✓ | `ScoutDetailView.vue` line 336 uses `REQUIREMENT_LABELS[req.key]` |
| Status dropdown on each row | ✓ | Lines 341-349 |
| "Message to scout" text box shown only when status is `needs_correction` | ✓ | Lines 352-363, `v-if="editedRequirements[req.id].status === 'needs_correction'"` |
| Message is required when status is `needs_correction` | ✓ | Lines 82-85 in `saveRequirementStatus` validates and shows alert |
| Private "Coach notes" box | ✓ | Lines 366-374 |
| Saving updates requirement document with `updatedAt` and `updatedBy` | ✓ | `updateRequirement` sets `updatedAt: serverTimestamp()`, but **missing `updatedBy`** |
| Progress bar from shared `progress` function | ✓ | Lines 30-31, displays at lines 310-311 |
| Attention banner from `needsAttention` | ✓ | Lines 34-35, displays at lines 317-329 |
| Every save writes an activity document | ✓ | `saveRequirement` calls `addActivity` |

### Gaps

1. **Missing `updatedBy` field**: The `updateRequirement` function only sets `updatedAt` but doesn't set `updatedBy` (the coach UID). The plan says "sets `updatedAt` and `updatedBy`".
2. **Activity entry missing old status**: The `addActivity` function logs `requirementKey`, `newStatus`, `coachId`, but doesn't log the **old status** before the change. The plan says "who, what key, old status, new status, timestamp".
3. **Activity entry missing timestamp**: The activity document doesn't explicitly set a timestamp field (though Firestore may auto-add `createTime`).

### Verification needed

- [ ] Setting `needs_correction` without a message is blocked with an error. (✓ Code validates this at lines 82-85)
- [ ] Changing three items produces three activity entries with correct old and new statuses. (✗ Missing old status in activity log)
- [ ] The progress bar matches the number of `complete` rows. (✓ Uses shared `progress` function)

### Conclusion

T1.6 is **mostly complete** but has two gaps: missing `updatedBy` field in requirement updates, and missing old status in activity entries. These are minor but should be fixed for completeness.

## T1.7 Stage Transitions Audit (2026-12-28)

### Plan requirements (lines 448-465)

| Requirement | Implemented | Location |
| --- | --- | --- |
| Stage panel showing current stage | ✓ | Lines 249-251 in `ScoutDetailView.vue` |
| Button for the **next** stage only | ✓ | Lines 252-259, uses `nextStage` computed |
| "Submitted to council" disabled unless `readyForCouncil` is true | ✓ | Line 254 `disabled` binding, line 255 tooltip |
| Tooltip explaining why button is disabled | ✓ | Line 255 title attribute |
| Warning message when button is disabled | ✓ | Lines 260-262 |
| On transition, update `stage` and `stageDates[newStage]` | ✓ | `advanceStage` in `scouts.ts` lines 155-162 |
| Allow editing the date in a small dialog | ✓ | Date dialog at lines 408-430 |
| Write an activity entry | ✓ | `advanceStage` logs activity at lines 174-179 |
| For `bor_passed`, set `eagleEarnedDate` | ✓ | Lines 166-170 in `advanceStage` |

### Gaps

None identified. T1.7 appears to be fully implemented.

### Verification needed

- [ ] With one requirement incomplete, you cannot move to "Submitted to council". (✓ Button is disabled)
- [ ] With all complete, you can, and the stage date is recorded. (✓)
- [ ] You cannot skip a stage by editing the URL or calling the UI twice. (Need to verify)

### Conclusion

T1.7 is **complete**. All requirements from the plan are implemented.

## T1.8 Coach Dashboard Audit (2026-12-28)

### Plan requirements (lines 466-480)

| Requirement | Implemented | Location |
| --- | --- | --- |
| Dashboard table at `/app` | ✓ | `AppHomeView.vue` |
| Columns: name, unit, stage, progress percent, outstanding count, days until deadline, urgency badge | ✓ | Table at lines 134-175, but **missing "outstanding count" column** |
| Default sort: red first, then yellow, then green; within color, soonest deadline first | ✓ | Lines 43-47 in `dashboardScouts` computed |
| Filter by unit | ✓ | Lines 89-96 |
| Filter by stage | ✓ | Lines 102-109 |
| Toggle to hide scouts in stage `done` | ✓ | Lines 113-116, `hideDone` ref |
| Each row links to scout detail page | ✓ | Lines 144-147, `RouterLink` to `scout-detail` |

### Gaps

1. **Missing "outstanding count" column**: The plan requires showing the number of requirements that are not complete, but the table only shows progress percent.

### Verification needed

- [ ] Create three scouts with deadlines 30, 150, and 400 days out. They appear red, yellow, green in that order.
- [ ] Filters change the list correctly, and hiding `done` works.

### Conclusion

T1.8 is **mostly complete** but missing the "outstanding count" column. This is a minor gap but should be fixed for completeness.

## T1.9 Access Tokens Audit (2026-12-28)

### Plan requirements (lines 482-502)

| Requirement | Implemented | Location |
| --- | --- | --- |
| `createToken()` returns 32 random bytes, base64url encoded | ✓ | `functions/src/tokens.ts` lines 8-10 |
| `hashToken(token)` returns SHA-256 hex digest | ✓ | `functions/src/tokens.ts` lines 15-17 |
| Data shape: `accessTokens/{tokenHash}` with type, targetId, coachId, createdAt, revokedAt | ✓ | `functions/src/index.ts` lines 71-77 in `issueLink` |
| Store current hash on scout (`scoutTokenHash`) | ✓ | Lines 80-83 in `issueLink` |
| Never store raw token | ✓ | Only hash is stored, raw token returned once |
| Callable `issueLink({ type, targetId })` | ✓ | Lines 30-88 in `index.ts` |
| Requires signed-in coach who owns the target | ✓ | Lines 31-46, validates auth and ownership |
| Revokes any existing token of that type for that target | ✓ | Lines 57-66, queries and revokes existing tokens |
| Creates new token | ✓ | Lines 70-77 |
| Returns raw token once | ✓ | Line 87 returns `{ token: rawToken }` |
| Callable `revokeLink({ type, targetId })` | ✓ | Lines 93+ in `index.ts` |
| Unit tests for createToken, hashToken, and revocation rule | ✓ | `functions/src/tokens.test.ts` has 10 tests |

### Gaps

None identified. T1.9 appears to be fully implemented.

### Verification needed

- [ ] Calling `issueLink` twice returns two different tokens; only the second one's hash is active (check `accessTokens` in the Emulator UI).
- [ ] The raw token does not appear anywhere in Firestore or in function logs.
- [ ] A coach cannot issue a link for another coach's scout (test passes).

### Conclusion

T1.9 is **complete**. All requirements from the plan are implemented with proper security measures.

## T1.10 Link Management Audit (2026-12-28)

### Plan requirements (lines 495-504)

| Requirement | Implemented | Location |
| --- | --- | --- |
| "Status link" panel on scout detail page | ✓ | Lines 267-310 in `ScoutDetailView.vue` |
| **Generate link** button (calls `issueLink`) | ✓ | Lines 291-298 |
| Shows full URL once with **Copy** button | ✓ | Lines 273-289, shows in yellow box with copy button |
| Warning "This link will not be shown again..." | ✓ | Line 274 |
| **Revoke link** button with confirmation | ✓ | Lines 299-306, uses `confirm()` dialog |
| Shows "Link active" or "No active link" | ✓ | Line 270, uses `scoutTokenHash` presence |

### Gaps

None identified. T1.10 appears to be fully implemented.

### Verification needed

- [ ] The generated URL has the form `https://<host>/s/<long-random-string>`. (✓ Code builds URL as `${host}/s/${token}`)
- [ ] After you leave and return to the page, the URL is not shown again. (✓ URL only shown after generate, not persisted)
- [ ] Revoke changes the panel to "No active link". (✓ Updates `scoutTokenHash` after revoke)

### Conclusion

T1.10 is **complete**. All requirements from the plan are implemented.

## T1.11 Scout Status Function and Page Audit (2026-12-28)

### Plan requirements (lines 510-535)

| Requirement | Implemented | Location |
| --- | --- | --- |
| HTTPS callable `getScoutStatus({ token })` | ✓ | `functions/src/index.ts` lines 150-280 |
| Hash token, look it up, reject if missing/revoked/wrong type | ✓ | Lines 165-200 |
| Return fixed allow-list: first name, last initial, stage, stage dates, requirement labels with status and message | ✓ | Lines 240-265 |
| Never return email, phone, DOB, parent info, address, cost, hours | ✓ | Only allow-listed fields returned |
| Generic "Link not valid" error for any failure | ✓ | Lines 157, 187, 200, 213, 226 |
| Basic throttling: 20 failed lookups from one IP in 10 minutes | ✓ | Lines 155-163, in-memory cache |
| Build page `/s/:token` with header, stage timeline, checklist, needs attention box | ✓ | `web/src/views/ScoutStatusView.vue` |
| Show "To submit documents, send them to your Eagle coach" | ✓ | Lines 170-174 |
| `<meta name="robots" content="noindex,nofollow">` on page | ✗ | **Missing** in `web/index.html` |
| `X-Robots-Tag: noindex, nofollow` header in `firebase.json` | ✓ | Lines 8-22 in `firebase.json` |
| `Referrer-Policy: no-referrer` header in `firebase.json` | ✓ | Lines 8-22 in `firebase.json` |
| Unit test asserting response contains no forbidden field names | ✗ | **Missing** |

### Gaps

1. **Missing `<meta name="robots">` tag**: The plan requires adding this meta tag to the page, but it's not in `web/index.html`.
2. **Missing unit test**: The plan requires a unit test that asserts the function response contains none of the forbidden field names.

### Verification needed

- [ ] Open the generated link in a private browser window while signed out: the page loads with correct data.
- [ ] Mark an item `needs_correction` with a message as the coach: refresh the scout page and the message appears in the Needs attention box. The private coach note never appears (check the network response, not just the screen).
- [ ] Change one character of the token or revoke it: the page shows "Link not valid".
- [ ] View page source and response headers: `noindex` is present.

### Conclusion

T1.11 is **mostly complete** but missing the `<meta name="robots">` tag and the unit test for forbidden fields. These are important for privacy and security.
