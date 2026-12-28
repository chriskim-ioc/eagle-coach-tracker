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
