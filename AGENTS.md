# Eagle Coach Tracker: agent brief

## What this project is
A Firebase web app that helps a District Eagle Coach track Eagle Scout rank paperwork. The scouts are minors, so privacy comes first. Coaches sign in. Scouts, unit leaders, and advancement chairs use secret links with no sign-in.

## Fixed stack (do not substitute)
- TypeScript with strict mode. No plain JavaScript files.
- Vue 3 (`<script setup lang="ts">`), Vite, Vue Router, Pinia. No Nuxt.
- Tailwind CSS v4: utility classes only. No `<style>` blocks, no `@apply`.
- Firebase modular SDK, Cloud Functions 2nd gen on Node 20, Firestore, Storage, Hosting, Auth.
- Zod for validation. Vitest and Vue Test Utils for tests. `pdf-lib` for PDFs.
- npm with exact versions (`--save-exact`). Firebase Emulator Suite only; never production.

## Folders
- `shared/` : types, Zod schemas, constants, pure logic. No Firebase imports.
- `web/src/views/` : one component per route, named `XxxView.vue`
- `web/src/components/ui/` : small generic components
- `web/src/components/<feature>/` : feature components
- `web/src/stores/` : Pinia stores (setup style)
- `web/src/composables/` : `useXxx.ts` files
- `web/src/lib/api/` : the ONLY code that calls Firebase
- `web/src/router/` : routes and guards
- `functions/src/` : Cloud Functions
- `scripts/` : one-off admin scripts
- `docs/` : decisions and verification log

## Hard rules
1. One task per session. Do only what the task card says. No extra features, libraries, or refactors.
2. Emulators only. Never touch the production project.
3. Business rules live in `shared/` as pure functions with unit tests.
4. Components never import from `firebase/*`. Only `web/src/lib/api/` does.
5. Public link pages get data only from Cloud Functions that return an allow-listed set of fields. Never return email, phone, date of birth, parent info, address, cost, hours, or coach notes on a public page.
6. Raw link tokens are never stored or logged. Store SHA-256 hashes only.
7. Never log names, emails, birthdates, or tokens.
8. Never loosen a security rule to make something work. Stop and ask instead.
9. Dates are `YYYY-MM-DD` strings. Date math uses UTC functions only.
10. No `any`, no `@ts-ignore`, no commented-out code, no unused files.

## Exact vocabulary
- Requirement statuses: `not_submitted`, `submitted`, `under_review`, `needs_correction`, `complete`
- Requirement keys: `project_plan`, `project_report`, `letter_1`, `letter_2`, `letter_3`, `letter_4`, `statement_of_ambition`, `rank_application`
- Stages: `collecting_documents`, `submitted_to_council`, `council_approved`, `bor_scheduled`, `bor_passed`, `final_sent_to_council`, `done`
- Link token types: `scout`, `unit`, `bor`
- Urgency: `green`, `yellow`, `red`

## Code style
- Every file starts with a 1 to 3 line comment on what it is for.
- Every exported function has a one-line comment. Comment the why, not the what.
- Descriptive names, no abbreviations. Components about 150 lines at most; functions about 30 lines at most.

## Session protocol
1. Reply first with a plan: files to create or change and commands to run, 10 lines at most. Wait for "go".
2. Implement. Run `npm run lint`, `typecheck`, and `test` in each package you touched. Fix failures. After two failed attempts, stop and ask.
3. Final reply: files changed; commands to verify; a reading guide (3-5 files, one sentence each); anything you are unsure about.