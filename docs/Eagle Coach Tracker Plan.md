# Eagle Coach Tracker: Plan

A planning document for a Firebase-hosted application that helps District Eagle Coaches track Eagle Scout rank applications.

Firebase is a good fit. To be precise, Firestore is the database, and the full stack would be **Firebase Hosting** (web app), **Authentication** (coaches), **Firestore** (data), **Cloud Storage** (uploaded documents), and **Cloud Functions** (secure status pages, PDFs, email). Functions requires the pay-as-you-go Blaze plan, but at this scale the cost should be near zero.

## 1. Users and access

| Role | Access | Auth |
| --- | --- | --- |
| **Coach (you, other volunteers)** | Manage their own scouts, review documents, generate PDFs | Sign-in (Google or email link) |
| **Scout / parent** | Read-only status page for one scout | Unique secret link |
| **Unit leader** | Read-only list of their unit’s scouts | Unique secret link now, sign-in later |
| **Unit advancement chair** | Enter BOR schedule and attendees for one scout | Unique secret link (write access, narrowly scoped) |

**Security note:** these scouts are minors, so the secret links matter. Use long random tokens (128 bits or more), store only a hash of each token, and let coaches regenerate or revoke a link. Don’t let the browser read Firestore directly for these pages. Instead, a Cloud Function takes the token and returns only the safe fields. That keeps names, emails, and birthdates from being exposed by a bad security rule. Add `noindex` headers so search engines never list the pages.

## 2. Data model (Firestore)

- `coaches/{uid}`: name, email, role (admin or coach)
- `units/{unitId}`: troop number, council or district, leader token hash, leader contact
- `scouts/{scoutId}`: `coachId`, `unitId`, name, email, phone, DOB, parent name and email, `eagleDeadline` (18th birthday), `stage`, `scoutTokenHash`
  - `project`: title, beneficiary rep name, address, cost, hours
  - `requirements/{reqId}`: one per tracked item (see below)
  - `bor`: date, time, location, status, `attendees[]` (name, email), submitted by
  - `activity/{id}`: audit log of who changed what and when
- `pdfTemplates`: template metadata and field mappings

**Requirement items**, each with a status of `not_submitted → submitted → under_review → needs_correction → complete`, plus a `message` shown to the scout and a private `coachNotes` field:

1. Project plan (workbook)
2. Project report
3. Letters of recommendation (four sub-items)
4. Statement of ambition
5. Eagle rank application

## 3. Process stages (state machine)

`Collecting documents → Submitted to council → Council approved → BOR scheduled → BOR passed → Final application sent to council → Done`

- Each stage has an entry date, so the status page can show a timeline.
- “Ready to submit to council” is computed automatically when every requirement is complete.
- The BOR date becomes the **Eagle earned date**.

## 4. Key screens

**Coach (signed in)**

- Dashboard: all scouts, sorted by urgency (age-out deadline, items needing review)
- Scout detail: profile, project info, requirement checklist with review controls, document viewer, link management (copy or regenerate links)
- Add or edit scout and unit
- PDF generation page

**Scout status page:** a stage timeline, a checklist with a clear status per item, a highlighted **“Needs attention”** box showing your correction messages, BOR details, and a note about how to upload or send documents.

**Unit page:** a table of scouts with a progress bar and current stage. Show only minimal fields (name, stage, items outstanding), not birthdates, contact info, or project finances.

**BOR page (advancement chair):** a form for date, time, location, and attendee names and emails, with a confirmation that it saved.

## 5. Documents

Decide early how scouts submit files. There are two options:

- **A:** Scouts keep emailing you, and you upload the files. This is simple and a good start.
- **B:** Scouts upload through their status link, with a Storage rule limiting file type and size. This is more convenient, but it means unauthenticated uploads, so you’d want to restrict it to PDF and images, cap sizes, and scan or review before trusting anything.

Recommendation: begin with A and add B in phase 2.

## 6. PDF output

Use `pdf-lib` in a Cloud Function to fill official fillable PDF forms (such as the Eagle Scout Rank Application) from stored data, then save the result to Storage for download. Check that you’re using the current BSA/Scouting America versions of the forms, since they change periodically.

## 7. Nice-to-haves worth building in

- **Age-out countdown:** the 18th-birthday deadline is the biggest risk in the whole process. Flag scouts as green, yellow, or red.
- **Email notifications** via Firebase’s Trigger Email extension, e.g. “your item needs correction” or “BOR scheduled.” Parent emails are already in the data, so they can be copied.
- **Multi-coach support:** a `coachId` on each scout plus security rules that limit coaches to their own scouts, with an admin who can see all.
- **Audit log** of every status change.
- **Privacy:** only collect what was listed, give scouts and parents a way to request deletion, and delete records some time after completion.

## 8. Suggested phases

1. **MVP (just you):** sign-in, scouts, requirement checklist, scout status page via secret link
2. **Unit page** and the BOR page with attendees
3. **PDF generation**
4. **Email notifications** and scout uploads
5. **Multi-coach onboarding**, unit-leader sign-in, polish

**Tech suggestion:** a Vue 3 single-page app (Vite, TypeScript, Tailwind CSS; no Nuxt), Firebase Hosting, and TypeScript Cloud Functions. A working prototype of the coach dashboard and scout status page can be built whenever you’re ready.

## Open questions and assumptions

Working assumptions: you start as the only coach, scouts don’t upload files themselves at first, and the unit leader sees only progress, not personal details. Please correct any that are wrong.

The one question most needed to shape the design:

**Which PDF forms do you need generated at the end** (e.g., the Eagle Scout Rank Application, project workbook summary, a council transmittal sheet)? If you can share the blank forms, they can be checked for fillable fields and the field mapping planned out.

# Implementation Roadmap: Granular Tasks

This part breaks the plan above into small tasks. Each task is sized so a less capable coding agent can complete it in one session, and so you can verify it before the next one starts. Work strictly in order. Do not start a task until the previous task’s **Verify** items all pass.

## How to use this roadmap

**For you (the reviewer):**

- Give the agent one task at a time, plus the “Ground rules” section below.
- After each task, run the **Verify** checklist yourself. Most checks are things you can see in a browser or the emulator UI.
- Commit to git after every verified task (`git commit -m "T1.4 units CRUD"`). If a later task breaks things, you can return to the last good commit.
- Keep a simple verification log (template at the end of this part).

**For the agent:** read the ground rules, then do only the task you were given. If something is unclear or the task seems to need a decision not written here, stop and ask instead of guessing.

## Ground rules for the executing agent

**Fixed technology decisions (do not substitute):**

- Language: TypeScript everywhere, `strict` mode on. No plain JavaScript files.
- Front end: Vue 3 (Composition API, `<script setup lang="ts">`) + Vite + Vue Router + Pinia, as a plain single-page app. **No Nuxt.**
- Styling: Tailwind CSS v4 through its Vite plugin. No other CSS framework and no component library; the small component kit is built in T0.7.
- Firebase: Firebase JS SDK v10+ (modular imports only), Cloud Functions **2nd gen** on Node 20, Firestore, Cloud Storage, Hosting, Authentication. Use the plain SDK in the web app; do not add VueFire in the MVP.
- Validation: Zod, shared between front end and functions.
- Tests: Vitest for logic, Vue Test Utils for components, `@firebase/rules-unit-testing` for security rules.
- Package manager: npm.
- PDF: `pdf-lib` inside a Cloud Function.
- Local development: always use the **Firebase Emulator Suite**. Never test against the production project with real scout data.

**Repository layout (create exactly this):**

```
eagle-coach-tracker/
  firebase.json
  firestore.rules
  firestore.indexes.json
  storage.rules
  shared/              # types, zod schemas, constants, pure logic (no Firebase imports)
  web/                 # Vue 3 + Vite + Tailwind app
    src/
      views/           # one component per route, named XxxView.vue
      components/
        ui/            # small generic pieces (AppButton, StatusChip, ...)
        scouts/        # feature-specific components
      stores/          # Pinia stores (auth, ...)
      composables/     # reusable logic, named useXxx.ts
      router/          # routes (index.ts) and guards (guards.ts)
      lib/
        api/           # the only code that calls Firebase
      assets/          # main.css: Tailwind import and design tokens
  functions/           # Cloud Functions
    src/
  scripts/             # one-off admin scripts (seed, dump PDF fields)
  docs/                # verification log, decisions
```

**Coding rules:**

1. Keep each file small and single-purpose. Prefer many small files over one large one.
2. Put all business logic (status rules, stage rules, deadline math, progress math) in `shared/` as **pure functions with unit tests**. UI and functions only call them.
3. Never put secrets in code. Use `.env.local` for the web app (ignored by git) and Firebase config for functions.
4. Never log personal data (names, emails, birthdates, tokens) in function logs.
5. The browser must **never** read the `accessTokens` collection or any other scout data using a link token. Link-token pages get their data only from Cloud Functions that return a minimal, allow-listed set of fields.
6. Every task ends with: `npm run lint`, `npm run typecheck`, `npm test` all passing, then a short note of what changed and how to verify it.
7. Do not add features, libraries, or refactors that the task did not ask for.

**Stop and ask the human if:**

- A task requires a Firebase console action (creating a project, enabling billing, enabling a sign-in provider). Those are marked **(Human)**.
- A test fails and you cannot fix it in two attempts.
- You are tempted to loosen a security rule to make something work.

## Front-end conventions (Vue 3 + Tailwind CSS)

**Where things live:**

- `views/`: one component per route, named `XxxView.vue`. Views arrange components and call stores or composables; they hold little logic.
- `components/ui/`: small generic pieces (button, input, chip). They know nothing about scouts or Firebase.
- `components/<feature>/`: pieces for one area, for example `scouts/RequirementRow.vue`.
- `stores/`: Pinia stores in the setup style, one file per store.
- `composables/`: reusable logic in files named `useXxx.ts`.
- `lib/api/`: the **only** place that calls Firestore, Storage, or Cloud Functions. Components never import from `firebase/*` directly.
- `router/`: routes in `index.ts`, navigation guards in `guards.ts`.

**Component rules:**

- Single-file components with `<script setup lang="ts">` first, then `<template>`. No `<style>` blocks.
- Type props with `defineProps<{ ... }>()` and events with `defineEmits<{ ... }>()`. Use `v-model` for form inputs.
- About 150 lines is the most a component should have. If it is longer, split it.
- No business rules inside components. Call the pure functions from `shared/`.
- Every view that loads data handles three states: loading, error, and empty.

**Tailwind rules:**

- Style only with Tailwind utility classes in the template. Colors, fonts, and radii come from the tokens in `assets/main.css`, never from hard-coded hex values.
- If the same group of classes appears three times, make it a component in `components/ui/`. Do not use `@apply`.
- Design mobile-first: base classes for phones, then `sm:` and `md:` prefixes for larger screens. The scout and BOR pages will mostly be opened on phones.
- Keep `prettier-plugin-tailwindcss` enabled so class order stays consistent.

**TypeScript rules:**

- `strict` is on. The `any` type and `@ts-ignore` are lint errors; use a real type, or `unknown` with a check.
- `typecheck` for the web app runs `vue-tsc --noEmit`.

## Readable-code rules (you will review the code)

1. Plain and boring beats clever. No deep nesting (more than 3 levels) and no long one-line chains that need a comment to explain.
2. Descriptive names with no abbreviations: `requirementStatus`, not `reqSt`.
3. Every file starts with a one-to-three line comment saying what the file is for. Every exported function has a one-line comment saying what it does. Comment the **why** for anything non-obvious; never restate the code.
4. Small functions with one job each, about 30 lines at most.
5. Every task reply ends with a **reading guide**: the 3 to 5 files most worth reading, in order, with one sentence each on what to look for.
6. No commented-out code, no unused files, and no TODO without a task id.

## Shared vocabulary (use these exact names)

- **Requirement statuses:** `not_submitted`, `submitted`, `under_review`, `needs_correction`, `complete`
- **Requirement keys:** `project_plan`, `project_report`, `letter_1`, `letter_2`, `letter_3`, `letter_4`, `statement_of_ambition`, `rank_application`
- **Stages:** `collecting_documents`, `submitted_to_council`, `council_approved`, `bor_scheduled`, `bor_passed`, `final_sent_to_council`, `done`
- **Link token types:** `scout`, `unit`, `bor`
- **Urgency colors:** `green`, `yellow`, `red`

## Phase 0: Project setup

**Phase goal:** an empty but working skeleton that runs entirely on your computer with the emulators. No product features yet.

### T0.1 (Human) Create the Firebase project

**Steps:**

1. In the Firebase console, create a project named `eagle-coach-tracker` (or similar). Turn Google Analytics off.
2. Upgrade to the Blaze plan. Set a budget alert (for example $5 per month) in Google Cloud billing.
3. Enable Authentication and turn on the **Google** sign-in provider.
4. Create a Firestore database in production mode, in a US region.
5. Enable Cloud Storage.
6. Register a Web app in project settings and keep the config values handy.

**Verify:**

- [ ] Console shows Firestore, Storage, Authentication (Google enabled), and Hosting available.
- [ ] A billing budget alert exists.

### T0.2 Install tools and create the repo

**Steps:**

1. Install Node 20 LTS and the Firebase CLI (`npm i -g firebase-tools`), then `firebase login`.
2. Create the repository folder with the layout above and run `git init`.
3. Add a `.gitignore` covering `node_modules`, `.env*`, `dist`, `lib`, `.firebase`, `*.log`, and `service-account*.json`.
4. Add a root `README.md` with one paragraph describing the project and a “How to run” placeholder.

**Verify:**

- [ ] `node -v` shows v20.x and `firebase --version` prints a version.
- [ ] `git status` is clean after the first commit.

### T0.3 Initialize Firebase services

**Steps:**

1. From the repo root run `firebase init` and select Firestore, Functions (TypeScript, ESLint yes), Hosting, Storage, and Emulators.
2. Hosting: public directory `web/dist`, single-page app **yes**, do not set up GitHub deploys.
3. Emulators: enable Auth, Functions, Firestore, Storage, Hosting, and the Emulator UI. Keep default ports.
4. Confirm `.firebaserc` points to your project id.

**Verify:**

- [ ] `firebase emulators:start` starts without errors (Hosting may warn that `web/dist` is empty; that is fine for now).
- [ ] The Emulator UI opens at `http://localhost:4000`.

### T0.4 Scaffold the web app

**Steps:**

1. In `web/`, run `npm create vue@latest` and choose TypeScript, Vue Router, Pinia, Vitest, ESLint, and Prettier (decline JSX and end-to-end testing). Rename the generated `type-check` script to `typecheck`. Then install `firebase` and `zod`.
2. Install Tailwind CSS v4 with its Vite plugin (`npm i tailwindcss @tailwindcss/vite`), register the plugin in `vite.config.ts`, and put `@import "tailwindcss";` at the top of `src/assets/main.css`. Install `prettier-plugin-tailwindcss` and enable it in the Prettier config.
3. Create `web/src/lib/firebase.ts` that initializes the app from `import.meta.env.VITE_FIREBASE_*` variables and exports `auth`, `db`, `storage`, and `functions`. In development (`import.meta.env.DEV`), connect each service to its emulator.
4. Create `web/.env.example` listing every variable name with empty values, and `web/.env.local` with your real values (not committed).
5. Replace the starter views with placeholders in `src/views/`: `HomeView` at `/`, `ScoutStatusView` at `/s/:token`, `UnitStatusView` at `/u/:token`, `BorView` at `/b/:token`, and `NotFoundView` as a catch-all. Delete the starter demo components and assets.

**Verify:**

- [ ] `npm run dev` in `web/` shows the Home page.
- [ ] Visiting `/s/abc` shows a placeholder, and an unknown path shows NotFound.
- [ ] The browser console shows no errors and no secrets are in git.

* [ ] Adding `class="text-3xl font-bold text-green-700"` to the Home heading visibly styles it, which proves Tailwind is working.
* [ ] `npm run typecheck` and `npm run lint` pass in `web/`.

### T0.5 Shared package and test tooling

**Steps:**

1. Create `shared/` with its own `package.json` and `tsconfig.json`. Export a placeholder `constants.ts` containing the vocabulary lists above as `as const` arrays plus their derived union types.
2. Configure `web/` and `functions/` to import from `shared/` (use TypeScript path aliases or npm workspaces, whichever is simpler; document the choice in `docs/decisions.md`).
3. Add Vitest to `shared/` and write one trivial test that checks the requirement keys list has 8 entries.
4. Add root npm scripts: `lint`, `typecheck`, `test` that run across `shared`, `web`, and `functions`.

**Verify:**

- [ ] `npm test` at the root passes and shows the trivial test.
- [ ] Both `web` and `functions` can import a constant from `shared` and typecheck.

### T0.6 Hello-world function end to end

**Steps:**

1. In `functions/src/index.ts`, add an `onCall` function `ping` that returns `{ ok: true, time: <ISO string> }`.
2. On the Home page, add a button that calls `ping` via `httpsCallable` and shows the result.
3. Run everything with the emulators and click the button.

**Verify:**

- [ ] Clicking the button shows `ok: true` and a timestamp.
- [ ] The Emulator UI’s Functions log shows the call.

### T0.7 Design tokens and base UI kit

**Goal:** a small set of well-named components and design tokens, so every later screen is built from the same pieces and is easy for you to read.

**Steps:**

1. In `web/src/assets/main.css`, define design tokens in Tailwind’s `@theme` block: a brand color scale (dark green), one color for each of the five requirement statuses, one for each of the three urgency colors, the font family, and the base corner radius. Keep all tokens in this one file.
2. In `web/src/components/ui/`, create these components, each one `.vue` file under 80 lines with typed props: `AppButton` (primary, secondary, danger, and a loading state), `AppInput`, `AppSelect`, `AppTextarea` (each with a visible label, an error message, and `v-model`), `AppCard`, `StatusChip` (takes a requirement status and shows its label and color), `UrgencyBadge`, `ProgressBar` (takes a percent), and `PageShell` (header, centered container, content slot).
3. Put the human-readable status and stage labels in one map in `shared/` (for example `statusLabels.ts`) and use it everywhere. Do not hard-code labels in components.
4. Register a development-only route `/dev/ui` (only when `import.meta.env.DEV`) that shows every component in every variant.
5. Write one Vue Test Utils test per component: it renders its label, emits its events, and shows its error text. The `StatusChip` test checks that all five statuses have a label.

**Verify:**

- [ ] `/dev/ui` shows every component in each variant, and the layout still works when you narrow the browser to phone width.
- [ ] A search of `web/src` finds no `<style>` blocks and no `@apply`.
- [ ] `npm test` passes.
- [ ] You open `AppButton.vue` and can follow it from top to bottom without scrolling.

**Phase 0 exit check:** a fresh clone plus `npm install` plus `firebase emulators:start` plus `npm run dev` works, and the Verify boxes for T0.1 to T0.7 are ticked in your log.

## Phase 1: MVP for a single coach

**Phase goal:** you can sign in, add units and scouts, review requirements, and send a scout a secret status link that works without sign-in. This phase is split into two halves so you can verify the coach side before the public-link side is built.

### Phase 1A: Coach side (signed in)

#### T1.1 Shared data types, schemas, and pure logic

**Goal:** one source of truth for data shapes and rules, fully unit tested, with no Firebase code.

**Steps:**

1. In `shared/`, create Zod schemas and inferred TypeScript types for `Coach`, `Unit`, `Scout`, `Project`, `Requirement`, `Bor`, and `ActivityEntry`, using the field lists from the data model in Part 1 of this doc.
2. Scout fields: `coachId`, `unitId`, `firstName`, `lastName`, `email`, `phone`, `dateOfBirth` (ISO date string), `parentName`, `parentEmail`, `eagleDeadline` (ISO date), `stage`, `stageDates` (map of stage to ISO date), `createdAt`, `updatedAt`.
3. Project fields: `title`, `beneficiaryName`, `beneficiaryAddress`, `cost` (number, dollars), `hours` (number).
4. Requirement fields: `key`, `status`, `message` (shown to the scout, may be empty), `coachNotes` (private), `updatedAt`, `updatedBy`.
5. Write pure functions, each in its own file with tests:
   - `eagleDeadline(dateOfBirth)`: the 18th birthday as an ISO date. Test leap-day birthdays (Feb 29) and normal dates.
   - `urgency(deadline, today)`: returns `green`, `yellow`, or `red`. Use these starting thresholds and put them in named constants: red when 90 days or fewer remain, yellow when 91 to 180 days remain, otherwise green; also red when the deadline has passed.
   - `progress(requirements)`: returns `{ completed, total, percent }` counting only `complete`.
   - `readyForCouncil(requirements)`: true only if all 8 requirements are `complete`.
   - `needsAttention(requirements)`: the list of requirements with status `needs_correction`.
   - `canTransition(fromStage, toStage)`: allows only the next stage in order (no skipping, no going back except by an explicit admin override flag).

**Verify:**

- [ ] `npm test` shows tests for every function above, including edge cases (leap day, deadline today, deadline passed, zero requirements complete, all complete).
- [ ] You can read each test name and agree it describes the rule you want. Adjust thresholds now if needed.

#### T1.2 Coach sign-in and allow-list

**Goal:** only approved coaches can use the app.

**Steps:**

1. Add a Sign in with Google button on the Home page and a Sign out button when signed in.
2. Create a Pinia store `useAuthStore` in `stores/auth.ts` that exposes the current user and a loading flag. Subscribe to `onAuthStateChanged` once, in `main.ts`, before the router starts.
3. After sign-in, read `coaches/{uid}`. If it does not exist, show a “Your account is not authorized” page and sign the user out after a button click. Do not create the document from the client.
4. Write `scripts/seedCoach.ts` that, given a uid, name, email, and role (`admin` or `coach`), creates `coaches/{uid}` using the Admin SDK against the emulator (flag) or production (explicit flag).
5. Add a `requireCoach` navigation guard in `router/guards.ts`, applied through route `meta: { requiresCoach: true }`, and a `/app` route that shows “Welcome, \<name>” for authorized coaches. The guard must wait for the loading flag to finish before it decides.

**Verify:**

- [ ] In the emulator, sign in with a fake Google account: you see “not authorized”.
- [ ] Run the seed script for that uid, sign in again: you see the welcome page.
- [ ] Visiting `/app` while signed out redirects to Home.

#### T1.3 Firestore security rules, version 1, with tests

**Goal:** lock the database before storing anything real.

**Steps:**

1. Write `firestore.rules`: deny everything by default. Allow a signed-in user to read their own `coaches/{uid}` document only.
2. For `units`, `scouts`, and all subcollections under scouts: allow read and write only if the user has a `coaches/{uid}` document **and** the record’s `coachId` equals their uid. (For MVP there is one coach; the rule is written for many coaches now so it does not have to change later.) Admins may read all.
3. Deny all client access to the `accessTokens` collection.
4. Validate on write: `coachId` cannot be changed after creation, and `stage` must be one of the allowed values.
5. Write rules tests with `@firebase/rules-unit-testing`: signed-out cannot read anything; unauthorized signed-in user cannot read anything; coach A can read and write their own scout; coach A cannot read coach B’s scout; nobody can read `accessTokens`.

**Verify:**

- [ ] The rules test suite passes and includes each case listed.
- [ ] You deliberately break one rule in a scratch copy and confirm a test fails (this proves the tests are real).

#### T1.4 Units: list, create, edit

**Steps:**

1. Create a `UnitsView` at `/app/units` listing units with troop number and leader name.
2. Create an add/edit form with fields: troop number (required), council or district (optional), leader name, leader email. Validate with the shared Zod schema and show field-level errors.
3. On save, write to `units/{id}` with `coachId` set to the signed-in uid.
4. No delete in MVP.

**Verify:**

- [ ] You can add two units and edit one. Reload the page and they persist.
- [ ] Submitting an empty form shows errors and writes nothing (check the Emulator UI).

#### T1.5 Scouts: add, edit, list

**Steps:**

1. Create `ScoutsView` at `/app/scouts` with a table: name, unit, stage, and deadline.
2. Create an add/edit form for all scout fields plus the project fields. Date of birth drives `eagleDeadline`, computed with the shared function on save and shown read-only.
3. Unit is a dropdown of existing units.
4. On **creating** a scout, write in one batch: the scout document (stage `collecting_documents`, `stageDates.collecting_documents` = today) and 8 requirement documents under `scouts/{id}/requirements/{key}` each with status `not_submitted`.
5. Show a scout detail page at `/app/scouts/:id` with the profile and project info (read-only for now).

**Verify:**

- [ ] Create a scout. In the Emulator UI you see the scout document and exactly 8 requirement documents.
- [ ] Edit the date of birth: `eagleDeadline` updates correctly.
- [ ] A scout whose unit is deleted or missing does not crash the table.

**Phase 1A exit check:** run the rules tests, add a unit and a scout, and confirm a second signed-in (unauthorized) account sees nothing.

### Phase 1B: Review workflow, links, and the scout status page

#### T1.6 Requirement checklist with review controls

**Steps:**

1. On the scout detail page, add a checklist of the 8 requirements with human-readable labels (for example `letter_1` shows as “Letter of recommendation 1”).
2. Each row has a status dropdown, a “Message to scout” text box (shown only when status is `needs_correction`, and required in that case), and a private “Coach notes” box.
3. Saving a row updates the requirement document and sets `updatedAt` and `updatedBy`.
4. Show a progress bar from the shared `progress` function and an attention banner listing items from `needsAttention`.
5. Every save also writes an `activity` document: who, what key, old status, new status, timestamp. No message text or notes in the log.

**Verify:**

- [ ] Setting `needs_correction` without a message is blocked with an error.
- [ ] Changing three items produces three activity entries with correct old and new statuses.
- [ ] The progress bar matches the number of `complete` rows.

#### T1.7 Stage transitions

**Steps:**

1. Add a stage panel on the scout detail page showing the current stage and a button for the **next** stage only.
2. The “Submitted to council” button is disabled unless `readyForCouncil` is true, with a tooltip explaining why.
3. On transition, update `stage`, set `stageDates[newStage]` to today (allow editing the date in a small dialog, since the real date may differ), and write an activity entry.
4. For the `bor_passed` stage, set a field `eagleEarnedDate` equal to the BOR date entered in the dialog. (Phase 2 will fill this automatically from BOR data.)

**Verify:**

- [ ] With one requirement incomplete, you cannot move to “Submitted to council”.
- [ ] With all complete, you can, and the stage date is recorded.
- [ ] You cannot skip a stage by editing the URL or calling the UI twice.

#### T1.8 Coach dashboard

**Steps:**

1. Replace `/app` with a dashboard table of the coach’s scouts: name, unit, stage, progress percent, outstanding count, days until deadline, urgency badge.
2. Default sort: red first, then yellow, then green; within a color, soonest deadline first.
3. Add filters: by unit, by stage, and a toggle to hide scouts in stage `done`.
4. Each row links to the scout detail page.

**Verify:**

- [ ] Create three scouts with deadlines 30, 150, and 400 days out. They appear red, yellow, green in that order.
- [ ] Filters change the list correctly, and hiding `done` works.

#### T1.9 Access tokens: generate, hash, revoke (server side)

**Goal:** secure, revocable link tokens, with the lookup done only inside Cloud Functions.

**Steps:**

1. In `functions/`, write a helper `createToken()` that returns 32 random bytes from `crypto.randomBytes`, encoded as base64url, and `hashToken(token)` that returns the SHA-256 hex digest.
2. Data shape: `accessTokens/{tokenHash}` with `type` (`scout`, `unit`, or `bor`), `scoutId` or `unitId`, `coachId`, `createdAt`, `revokedAt` (null by default). Also store the current hash on the scout (`scoutTokenHash`) so the coach UI can tell whether a link exists. Never store the raw token.
3. Callable function `issueLink({ type, targetId })`: requires a signed-in coach who owns the target; revokes any existing token of that type for that target; creates a new one; returns the **raw token once**.
4. Callable function `revokeLink({ type, targetId })`.
5. Unit tests (Vitest) for `createToken`, `hashToken`, and for the rule that issuing a new token revokes the old one. Use the Firestore emulator for the function tests.

**Verify:**

- [ ] Calling `issueLink` twice returns two different tokens; only the second one’s hash is active (check `accessTokens` in the Emulator UI).
- [ ] The raw token does not appear anywhere in Firestore or in function logs.
- [ ] A coach cannot issue a link for another coach’s scout (test passes).

#### T1.10 Link management in the coach UI

**Steps:**

1. On the scout detail page, add a “Status link” panel with a **Generate link** button (calls `issueLink`), shows the full URL once with a **Copy** button, and warns “This link will not be shown again. Generating a new link disables the old one.”
2. Add a **Revoke link** button with a confirmation step.
3. Show “Link active” or “No active link” using `scoutTokenHash` presence.

**Verify:**

- [ ] The generated URL has the form `https://<host>/s/<long-random-string>`.
- [ ] After you leave and return to the page, the URL is not shown again.
- [ ] Revoke changes the panel to “No active link”.

#### T1.11 Scout status function and page

**Goal:** the public, no-sign-in status page, returning only safe data.

**Steps:**

1. Write HTTPS callable `getScoutStatus({ token })`. Hash the token, look it up, reject if missing, revoked, or not type `scout`. Return a **fixed allow-list** of fields only: scout first name and last initial, stage and stage dates, requirement labels with status and `message` (never `coachNotes`), progress, and later BOR details. Do **not** return email, phone, date of birth, parent info, address, cost, or hours.
2. For any failure return the same generic “Link not valid” error so attackers cannot tell whether a token ever existed.
3. Add basic throttling: after 20 failed lookups from one IP in 10 minutes, return the generic error without querying Firestore (an in-memory counter is acceptable for MVP; note its limits in `docs/decisions.md`).
4. Build the page `/s/:token`: header with the scout’s name, a stage timeline (completed, current, upcoming), a checklist with a status chip per item, and a prominent “Needs attention” box listing correction messages. Show a short note: “To submit documents, send them to your Eagle coach.”
5. Add `<meta name="robots" content="noindex,nofollow">` to this page and a `X-Robots-Tag: noindex, nofollow` header plus `Referrer-Policy: no-referrer` in `firebase.json` hosting headers for all `/s/**`, `/u/**`, and `/b/**` paths.
6. Add a unit test that asserts the function response contains none of the forbidden field names.

**Verify:**

- [ ] Open the generated link in a private browser window while signed out: the page loads with correct data.
- [ ] Mark an item `needs_correction` with a message as the coach: refresh the scout page and the message appears in the Needs attention box. The private coach note never appears (check the network response, not just the screen).
- [ ] Change one character of the token or revoke it: the page shows “Link not valid”.
- [ ] View page source and response headers: `noindex` is present.

**Phase 1 exit check (MVP demo):** with the emulators running, add a unit and a scout, mark items, generate a link, view it in a private window, correct an item, and move through the first stage transition. Tick every Verify box for T1.1 to T1.11.

## Phase 2: Unit status page and Board of Review

**Phase goal:** unit leaders can see their scouts’ progress, advancement chairs can enter BOR details, and the scout page shows the BOR and the final stages.

### T2.1 Unit status function

**Steps:**

1. Write callable `getUnitStatus({ token })` using the same hash lookup and generic-failure behavior as `getScoutStatus`, requiring token type `unit`.
2. Return only: unit troop number, and for each scout in that unit (and owned by the token’s coach): first name and last initial, stage, progress percent, outstanding count, and whether any item needs correction (boolean only, no message text). Exclude scouts in stage `done` older than 90 days.
3. Never return email, phone, birthdate, parent info, project details, cost, or hours.
4. Add a test that asserts forbidden fields are absent.

**Verify:**

- [ ] With scouts in two different units, a unit token returns only that unit’s scouts.
- [ ] The response contains no forbidden fields (check the network tab).

### T2.2 Unit page and unit link management

**Steps:**

1. Build `/u/:token`: troop number heading, and a table of scouts with a progress bar, stage label, and an “Action needed” flag. Sort by stage then name.
2. Add `noindex` handling (already set by hosting headers; confirm).
3. On the coach Units page, add a link panel per unit using `issueLink` and `revokeLink` with type `unit`, same one-time-display behavior as the scout link.

**Verify:**

- [ ] A unit link opened in a private window shows the correct scouts and progress.
- [ ] Revoking the unit link makes the page show “Link not valid”.
- [ ] Regenerating the link invalidates the previous one.

### T2.3 BOR data model and functions

**Steps:**

1. BOR shape (stored at `scouts/{id}/bor/current`): `date`, `time`, `location`, `attendees` (array of up to 12 objects with `name` and `email`), `submittedAt`, `submittedVia` (`link` or `coach`), `outcome` (`pending`, `passed`, `not_passed`).
2. Validate with a shared Zod schema: date must be today or later when first entered, location 1 to 200 characters, attendee names 1 to 100 characters, emails valid, and no HTML tags in any text field (strip or reject).
3. Callable `getBorForm({ token })` returns the current BOR data plus the scout’s first name and last initial, requiring token type `bor`.
4. Callable `submitBor({ token, data })` validates, writes the BOR, writes an activity entry (`submittedVia: link`), and if the scout is in stage `council_approved`, moves the scout to `bor_scheduled` with the stage date set to today. Reject writes if the scout’s stage is earlier than `council_approved` or later than `bor_scheduled`, or if `outcome` is already decided.
5. Apply the same failed-lookup throttling as other token functions. Also cap submissions at 10 per token per day.

**Verify:**

- [ ] Function tests pass for: valid submission, invalid email, 13 attendees, HTML in a name, wrong stage, repeated submissions beyond the cap.
- [ ] A BOR token cannot be used with `getScoutStatus` or `getUnitStatus`, and a scout token cannot be used with `submitBor`.

### T2.4 BOR page for the advancement chair

**Steps:**

1. Build `/b/:token` with a form: date, time, location, and a repeatable list of attendees (name and email) with add and remove buttons.
2. Pre-fill from `getBorForm`. On submit, show a clear success message with the saved values. Show field-level validation errors.
3. If the scout is not yet at the stage that allows entry, show “This scout is not ready for a Board of Review yet. Please check back later.” and hide the form.
4. Add a short privacy note: “Names and emails entered here are used only to schedule this Board of Review.”

**Verify:**

- [ ] Submitting a valid BOR as a signed-out user succeeds, and the coach UI shows the stage as `bor_scheduled`.
- [ ] Reopening the link shows the saved values and allows editing them.
- [ ] Trying the page for a scout still in `collecting_documents` shows the not-ready message.

### T2.5 BOR link management and coach BOR view

**Steps:**

1. Add a “BOR link” panel on the scout detail page using `issueLink` with type `bor` (one-time display, revoke, regenerate).
2. Add a BOR panel on the scout detail page showing date, time, location, attendees, and who submitted it. The coach can also enter or edit BOR data directly (writes `submittedVia: coach`).
3. Add buttons **Mark BOR passed** and **Mark BOR not passed**. Passing sets `outcome: passed`, moves the stage to `bor_passed`, and sets `eagleEarnedDate` to the BOR date automatically. Not passed sets `outcome: not_passed`, leaves the stage unchanged, and shows a banner so the coach can enter a new BOR.
4. Add stage buttons for `final_sent_to_council` and `done`, with editable dates, as in T1.7.

**Verify:**

- [ ] Marking BOR passed sets `eagleEarnedDate` to exactly the BOR date you entered.
- [ ] Marking not passed does not advance the stage.
- [ ] The activity log records each of these actions.

### T2.6 BOR and final stages on the scout status page

**Steps:**

1. Extend `getScoutStatus` to return BOR date, time, and location (not attendee emails; attendee names are optional and off by default).
2. Show a “Board of Review” card on `/s/:token` when a BOR exists, and show the Eagle earned date once passed.
3. Show the final stages on the timeline: Board passed, Final application sent to council, Done.

**Verify:**

- [ ] After the advancement chair submits a BOR, the scout page shows its date, time, and location.
- [ ] Attendee emails never appear in the response.
- [ ] A full run through every stage displays correctly on the timeline.

### T2.7 Site navigation

**Goal:** every coach screen can be reached from visible navigation (no typing URLs), the public link pages stay deliberately isolated, and sign-in redirects behave safely. This task comes last in Phase 2 because it needs the unit, BOR, and scout screens to exist.

**Navigation map:**

| Area | Who | Navigation |
| --- | --- | --- |
| Coach app (`/app/**`) | Signed-in coaches | An app shell with a top bar: **Dashboard**, **Scouts**, **Units**, the coach’s name, and **Sign out**. On phones, a bottom tab bar replaces the top links. Detail pages show a breadcrumb trail. |
| Scout status page (`/s/:token`) | Scout and parent | A bare header with the app name only. **No links to any other page.** |
| Unit status page (`/u/:token`) | Unit leader | Same bare header. No links to scout detail. |
| BOR page (`/b/:token`) | Advancement chair | Same bare header. No links elsewhere. |
| Home (`/`) | Everyone | Signed out: app name, one sentence of description, and a **Sign in** button. Signed-in coach: redirect to `/app`. |
| Not found and Not authorized | Everyone | A short message and one button back: **Back to dashboard** for a signed-in coach, otherwise **Back to home**. |

**Why the public pages have no links:** a link page that points to the coach app or to other pages invites guessing and gives away that more data exists. Keep them single-purpose.

**Steps:**

1. **Route structure.** Move the existing coach routes under one parent route with the path `/app`, the component `AppShell`, and `meta: { requiresCoach: true }`. Children: Dashboard at the empty path (route name `dashboard`), `scouts` (`scouts`), `scouts/:id` (`scout-detail`), and `units` (`units`). Do not change any existing URL. Give every route a `meta.title`.
2. **One list of menu items.** Create `web/src/router/navigation.ts` exporting `navItems`, an array of `{ label, routeName, adminOnly? }` for Dashboard, Scouts, and Units. The top bar and the bottom tab bar both read this list, so a menu item is added in one place. (T5.1 will add an “Admin” item with `adminOnly: true`.) Write a helper `visibleNavItems(items, isAdmin)` that hides admin-only items from non-admins, and test it.
3. **App shell.** Create `components/layout/AppShell.vue` (top bar, main area with `<RouterView />`, bottom tab bar), `NavLinks.vue`, `UserMenu.vue` (name and Sign out), and `BottomTabBar.vue` (shown below the `md` breakpoint only, with bottom padding added to the main area so it never covers content). Use `RouterLink` with an active-class prop to highlight the current section. Dashboard uses the exact-active class, because `/app` is the start of every other coach path. Wrap each menu in `<nav aria-label="...">`, make every tap target at least 44 pixels tall, and keep a visible focus ring.
4. **Page titles.** Add a `router.afterEach` hook that sets `document.title` to the route’s `meta.title` followed by “ - Eagle Coach Tracker”. Public pages use one generic title (“Eagle progress”) and **never** include a scout’s name, because titles appear in browser history and on shared screens.
5. **Breadcrumbs.** Create `components/layout/BreadcrumbTrail.vue` taking `items: { label: string; to?: RouteLocationRaw }[]`. Use it on the scout detail page (“Scouts” then the scout’s name). The last item is plain text, not a link.
6. **Safe redirects.** Create `web/src/lib/safeRedirect.ts` exporting `safeRedirect(value: unknown): string`. It returns the value only if it is a string that equals `/app` or starts with `/app/`, contains no `..`, no `//`, and no `:`; otherwise it returns `/app`. In the `requireCoach` guard, send a signed-out visitor to Home with `query: { redirect: to.fullPath }`. After sign-in, go to `safeRedirect(route.query.redirect)`. A signed-in coach who opens Home goes straight to `/app`.
7. **Public shell.** Create `components/layout/PublicShell.vue`: a header showing the app name as plain text (not a link), a content slot, and a small footer. Use it in `ScoutStatusView`, `UnitStatusView`, `BorView`, and their “Link not valid” screens. It contains no `RouterLink` and no `<a>` element. (A Privacy link is added to the footer in T5.3.)
8. **Not found and not authorized.** Update `NotFoundView` and `NotAuthorizedView` with the buttons in the map above. They read the auth store to choose the label and destination.
9. **Tests.**
   - `safeRedirect`: `/app` and `/app/scouts/abc` pass through. `undefined`, `https://example.com`, `//example.com`, `/app/../x`, `/application`, and `/s/sometoken` all return `/app`.
   - Every `routeName` in `navItems` resolves with `router.resolve` without error.
   - `visibleNavItems`: a coach does not see an admin-only item and an admin does.
   - `NavLinks`: the link for the current route has the active classes and the others do not.
   - `PublicShell`: the rendered output contains no `<a>` elements.

**Verify:**

- [ ] Signed in as a coach, you can reach the dashboard, scouts list, units list, a scout’s detail page, and get back, using only on-screen navigation.
- [ ] The current section is highlighted. At phone width the bottom tab bar replaces the top links and does not hide any page content.
- [ ] Opening `/app/scouts` while signed out sends you to Home, and after signing in you land on `/app/scouts`.
- [ ] Visiting `/?redirect=https://example.com` and signing in lands on `/app`, not on example.com.
- [ ] Opening a scout, unit, and BOR link in a private window shows no links and no navigation bar. View the page source and confirm there is no mention of `/app`.
- [ ] Tab titles show the section name in the coach app, and the generic title with no scout name on public pages.
- [ ] With the keyboard only, Tab moves through the navigation in order and each item shows a visible focus ring.

**Phase 2 exit check:** run a complete scout from `collecting_documents` to `done` using the three link types, and confirm every public response is free of forbidden fields. Then reach every coach screen using only the on-screen navigation, without typing a URL.

## Phase 3: PDF generation

**Phase goal:** produce filled PDFs from stored data for printing and council submission.

### T3.1 (Human) Gather the blank forms and decide the output set

**Steps:**

1. Download the current official versions of each form you need (for example the Eagle Scout Rank Application and any council transmittal or checklist forms).
2. Place them in `functions/assets/pdf/` and record in `docs/decisions.md` the form name, version or revision date, and source URL.
3. List which output PDFs you want. For each, list the data fields that should appear on it.

**Verify:**

- [ ] Each form opens in a PDF reader and you can click into fields (meaning it is fillable). Note any that are not fillable; these need a different approach, discussed with the agent before building.

### T3.2 Field discovery script

**Steps:**

1. Write `scripts/dumpPdfFields.ts` using `pdf-lib` that prints every form field’s name and type for a given PDF as a table, and saves it to `docs/pdf-fields/<form>.json`.
2. Run it on each form.

**Verify:**

- [ ] You can open each JSON file and recognize fields such as name, address, and dates.

### T3.3 Field mapping files

**Steps:**

1. For each form, create `functions/src/pdf/mappings/<form>.ts` that maps each PDF field name to a data path (for example `"Scout Name"` maps to `scout.firstName + " " + scout.lastName`). Use small pure formatter functions for dates, currency, and phone numbers, in `shared/`, with unit tests.
2. Fields with no data stay blank. Never invent values.
3. Add a mapping test that checks every mapped PDF field name actually exists in the form (catches typos).

**Verify:**

- [ ] The mapping test passes for every form.
- [ ] Date and currency formatter tests pass (for example `1234.5` becomes `$1,234.50`).

### T3.4 Generate function

**Steps:**

1. Callable `generatePdf({ scoutId, form })`: requires a signed-in coach who owns the scout. Loads data, fills the form using the mapping, does **not** flatten by default (so you can fix fields by hand), and saves to Storage at `generated/{coachId}/{scoutId}/{form}-{timestamp}.pdf`.
2. Return a short-lived signed download URL (15 minutes).
3. Storage rules: deny all client reads and writes under `generated/`. Access is only through signed URLs from the function.
4. Write an activity entry for each generation (form name only).

**Verify:**

- [ ] Running the function against the emulator for a test scout produces a PDF where name, unit, project title, hours, and cost appear in the right boxes.
- [ ] Trying to read `generated/...` directly from the browser fails.

### T3.5 PDF page in the coach UI

**Steps:**

1. On the scout detail page, add a “Documents to print” panel listing the configured forms with a **Generate** button for each.
2. Show a spinner, then an **Open PDF** link when ready. Show a readable error if generation fails.
3. Warn the coach if the scout has missing data that the form needs (for example no project title) before generating.

**Verify:**

- [ ] A scout with complete data generates cleanly.
- [ ] A scout missing a project title shows the warning and still allows generating.
- [ ] Print the PDF and compare against the real form for accuracy. Record the comparison in your log.

**Phase 3 exit check:** for one real or realistic test scout, every form you chose generates correctly and you are comfortable submitting it.

## Phase 4: Document storage, email notifications, and scout uploads

**Phase goal:** keep the actual files in the app, notify families automatically, and optionally let scouts upload.

### T4.1 Coach uploads and document viewer

**Steps:**

1. On each requirement row, add an **Upload file** button (PDF, JPG, PNG; maximum 15 MB). Store at `documents/{coachId}/{scoutId}/{requirementKey}/{timestamp}-{safeFileName}`.
2. Storage rules: only the owning coach (matched by the `coachId` in the path and the `coaches/{uid}` document) can read and write; enforce content type and size limits in the rule.
3. Record each file in Firestore under the requirement (`files[]`: path, original name, size, uploadedAt). Show a list with **View** (opens via a short-lived download URL) and **Delete**.
4. When a file is uploaded to a `not_submitted` requirement, offer (do not force) to set it to `submitted`.

**Verify:**

- [ ] Uploading a 20 MB file or a `.exe` is rejected by the rules (test with the Storage emulator and a rules test).
- [ ] Another coach’s account cannot open the file path.
- [ ] Deleting a file removes both the Storage object and the Firestore record.

### T4.2 Email setup

**Steps:**

1. **(Human)** Install the **Trigger Email from Firestore** extension and connect an SMTP provider (for example a transactional email service) or a dedicated Gmail account. Set a clear “from” name such as “Eagle Coach”.
2. The extension watches a `mail` collection. Add a rule denying all client access to `mail`.
3. Write a helper in `functions/` that adds a document to `mail` with `to`, `message.subject`, and `message.html`/`text` built from small templates.
4. Create text templates in `functions/src/email/templates/` for: correction needed, BOR scheduled, stage advanced, and a weekly digest to the coach. Keep each under 150 words and always include the scout’s status link instructions, not the raw link (the raw link is never stored).

**Verify:**

- [ ] A test document added manually to `mail` sends an email to your own address.
- [ ] A client cannot write to `mail` (rules test).

### T4.3 Notification triggers

**Steps:**

1. Firestore trigger on requirement updates: when status changes **to** `needs_correction`, send one email to the scout and parent addresses saying an item needs attention and to open the status page. Do not include the correction message text in the email body.
2. Trigger on BOR submission: email the scout, parent, and coach the BOR date, time, and location.
3. Prevent duplicates: store `lastNotifiedAt` on the requirement and skip if less than 1 hour ago.
4. Add a per-scout setting **Send email notifications** (default on) that the coach can turn off. Triggers must respect it.
5. Add a scheduled function (daily) that emails the coach a digest of red-urgency scouts and items waiting for review.

**Verify:**

- [ ] Marking an item `needs_correction` sends exactly one email, even if you click save twice in a row.
- [ ] With notifications off, no email is sent.
- [ ] The email contains no birthdate, phone number, or correction message text.

### T4.4 (Optional) Scout uploads through the status link

Skip this task until you decide you want it. It adds risk because the uploader is not signed in.

**Steps:**

1. Callable `requestUpload({ token, requirementKey, fileName, contentType, size })`: validates the token and limits (PDF, JPG, or PNG; maximum 10 MB; maximum 5 files per requirement), then returns a short-lived signed upload URL to a **quarantine** path `incoming/{scoutId}/...`.
2. Storage trigger on files in `incoming/`: check type by reading the file signature (not just the extension), then move accepted files to the normal documents path and add a `files[]` entry marked `uploadedBy: scout`. Delete rejected files.
3. The requirement automatically becomes `submitted`, and the coach receives an email notification.
4. Add an Upload button on `/s/:token` for items that are `not_submitted` or `needs_correction`.

**Verify:**

- [ ] A valid PDF appears in the coach UI marked as uploaded by the scout.
- [ ] A renamed `.exe` saved as `.pdf` is rejected and deleted.
- [ ] Revoking the scout’s link immediately blocks new uploads.

## Phase 5: Multi-coach support and hardening

**Phase goal:** safe to share with other volunteers, and safe to leave running.

### T5.1 Coach management for admins

**Steps:**

1. Add an admin-only page `/app/admin/coaches` listing coaches with name, email, role, and active state.
2. Callable `inviteCoach({ email, name })` (admin only): creates a pending invite in `coachInvites/{email}`. When that person first signs in with Google using the same email, a function converts the invite into `coaches/{uid}`.
3. Admins can deactivate a coach. Rules treat deactivated coaches as unauthorized.
4. Admins can reassign a scout to a different coach (changes `coachId`; also moves Storage files or updates paths, and revokes that scout’s active links).

**Verify:**

- [ ] A newly invited volunteer can sign in and sees an empty dashboard, not anyone else’s scouts.
- [ ] A deactivated coach is locked out on the next request.
- [ ] Rules tests cover coach isolation for every collection, including `activity`, `bor`, and Storage paths.

### T5.2 Unit leader sign-in (optional upgrade)

**Steps:**

1. Add a `unitLeaders/{uid}` collection mapping a signed-in user to unit ids (read-only role).
2. Allow unit leaders to call a signed-in version of `getUnitStatus` (same safe field list). Keep the link-based page working until you choose to retire it.
3. Add an admin or coach action to invite a unit leader by email.

**Verify:**

- [ ] A unit leader sees only their own unit.
- [ ] A unit leader cannot open the coach app or any scout detail.

### T5.3 Privacy, retention, and deletion

**Steps:**

1. Scheduled function (monthly) that finds scouts with stage `done` for more than 12 months (make this a named constant) and deletes the scout record, its subcollections, Storage files, and access tokens. Send the coach a list of what will be deleted 14 days before.
2. Add a coach-triggered **Delete scout and all data** action with a typed confirmation.
3. Add a short privacy notice page at `/privacy` explaining what is collected, why, who can see it, and how to request deletion. Link it from every public page footer.

**Verify:**

- [ ] Deleting a test scout removes documents, Storage files, and tokens (check the Emulator UI and Storage tab).
- [ ] The privacy page is reachable from the scout, unit, and BOR pages.

### T5.4 Security hardening

**Steps:**

1. Enable **App Check** (reCAPTCHA Enterprise or v3) for the web app and enforce it on callable functions used by public pages.
2. Review every callable function: confirm it checks authentication or a token, validates input with Zod, and returns only allow-listed fields.
3. Add a Content Security Policy header in `firebase.json` that allows only the app’s own scripts and Firebase endpoints.
4. Run `npm audit` and resolve high-severity issues. Pin dependency versions.
5. Write `docs/security-checklist.md` listing each control and where it is implemented.

**Verify:**

- [ ] A direct call to a public function without an App Check token is rejected.
- [ ] A scripted test hitting a status function with 100 random tokens never succeeds and gets throttled.
- [ ] The security checklist has a file and line reference for each item.

### T5.5 Backups and exports

**Steps:**

1. Enable scheduled Firestore backups (daily, 7 day retention) in Google Cloud.
2. Add a coach-facing **Export my scouts (CSV)** button that downloads non-sensitive progress fields. Use a callable function and require sign-in.

**Verify:**

- [ ] A backup appears in the Cloud console the next day.
- [ ] The CSV opens in a spreadsheet and includes only fields you approve.

### T5.6 Production deployment

**Steps:**

1. Create a second Firebase project for **staging** and use it for a full rehearsal first (`firebase use` aliases `staging` and `prod`).
2. Deploy rules, indexes, functions, and hosting to staging. Run the full walkthrough from the Phase 2 exit check there.
3. Set production environment variables and deploy to prod. Seed your own admin coach account with the seed script.
4. Add the final Hosting domain (and optionally a custom domain) to the authorized domains in Authentication settings.
5. Write `docs/runbook.md`: how to deploy, how to rotate a leaked link, how to restore from backup, and who to contact.

**Verify:**

- [ ] A complete scout journey works on staging.
- [ ] On prod, only your seeded account can sign in to the coach area.
- [ ] Security rules and function permissions were deployed from the repo, not edited by hand in the console.

## Manual end-to-end acceptance script

Run this before sharing the app with other coaches. Use test data only.

1. Sign in as coach A. Create a unit and a scout who turns 18 in about 4 months. Confirm the dashboard shows yellow.
2. Generate the scout link. Open it in a private window. Confirm it shows 8 items not submitted and no private data.
3. Upload or mark five items complete, mark one `needs_correction` with a message, and confirm the scout page shows the message and the coach note stays hidden.
4. Complete all items, advance to “Submitted to council”, then “Council approved”.
5. Generate the BOR link and submit a BOR as a signed-out user. Confirm the stage becomes `bor_scheduled` and the scout page shows the date.
6. Mark BOR passed. Confirm the Eagle earned date equals the BOR date.
7. Generate every PDF and compare it to the official forms.
8. Advance to `final_sent_to_council` and `done`.
9. Sign in as coach B. Confirm coach B sees none of coach A’s data and cannot open any of coach A’s URLs or file paths.
10. Revoke each of the three links for the test scout and confirm each page shows “Link not valid”.

## Handing a task to a less capable agent: prompt template

Copy this and fill in the task id and text for each session.

> You are working on the Eagle Coach Tracker repository. First read the “Ground rules for the executing agent” and “Shared vocabulary” sections. Your task is **&#60;T-number and title>**, copied below. Do only this task. Follow the steps in order. Use the emulators only. When finished, run lint, typecheck, and tests, then reply with: (1) a list of files you created or changed, (2) the commands I should run to verify, (3) a reading guide: the 3 to 5 most important files to read first, in order, with one sentence on what each does, and (4) anything you were unsure about. If you need a decision that is not in the task, stop and ask me before continuing.
>
> \<paste the task section here>

## Verification log template

Keep this in `docs/verification-log.md` and add one row per task.

| Task | Date | Verified by | Result | Notes / commit |
| --- | --- | --- | --- | --- |
| T0.1 |  |  | pass / fail |  |
| T0.2 |  |  | pass / fail |  |
| T1.1 |  |  | pass / fail |  |

## Summary of phases and checkpoints

| Phase | Tasks | What you can demonstrate afterward |
| --- | --- | --- |
| 0 Setup | T0.1 to T0.7 | Empty Vue app runs locally with emulators; a test function responds; the base UI kit renders at /dev/ui |
| 1A Coach side | T1.1 to T1.5 | Sign in, add units and scouts, security rules tested |
| 1B Review and links | T1.6 to T1.11 | Review checklist, stage changes, dashboard, secret scout status page |
| 2 Unit and BOR | T2.1 to T2.7 | Unit page, BOR entry by advancement chair, full stage timeline, site navigation |
| 3 PDFs | T3.1 to T3.5 | Filled council forms ready to print |
| 4 Files and email | T4.1 to T4.4 | Documents stored in the app, automatic emails, optional scout uploads |
| 5 Sharing and hardening | T5.1 to T5.6 | Safe for other volunteers; backups, privacy, staging and production |

# Agent Playbook: Running the Roadmap with a Less Capable Agent

The roadmap says what to build. This part says how to run each session so a less capable agent stays on track and you can check the result. It adds a repeatable session routine, a project brief the agent reads every time, four decisions that remove ambiguity, command-level task cards for Phase 0 and Phase 1A, fixes for common failures, and a five-minute review checklist.

## The session routine (same for every task)

1. **Start a fresh agent session for each task.** Long sessions drift and forget the rules.
2. **Give the agent two things:** the project brief below (saved as `AGENTS.md` in the repo root, which many coding agents read automatically) and the one task card for this session.
3. **Ask for a plan first.** The agent replies with the files it will create or change and the commands it will run, in 10 lines or fewer, then waits. Check the file list against the task card. Reply “go” only if it matches.
4. **The agent implements,** then runs `npm run lint`, `npm run typecheck`, and `npm test` in every package it touched. If a check still fails after two attempts, it stops and asks you.
5. **The agent’s final reply** lists changed files, the commands to verify, a reading guide (3 to 5 files, one sentence each), and anything it was unsure about.
6. **You verify.** Run the task’s Verify checklist, read the files in the reading guide, and apply the review checklist at the end of this part.
7. **Pass:** commit (`git add -A && git commit -m "T1.4 units CRUD"`) and add a row to the verification log. **Fail:** paste the exact error output into the same session with “Fix only this problem.” After two rounds, discard the work with `git restore . && git clean -fd` (this deletes all uncommitted changes) and start a new session with a sharper prompt.

## Project brief (save as AGENTS.md in the repo root)

```markdown
# Eagle Coach Tracker: agent brief

## What this project is
A Firebase web app that helps a District Eagle Coach track Eagle Scout rank paperwork. The scouts are minors, so privacy comes first. Coaches sign in. Scouts, unit leaders, and advancement chairs use secret links with no sign-in.

## Fixed stack (do not substitute)
- TypeScript with strict mode. No plain JavaScript files.
- Vue 3 (<script setup lang="ts">), Vite, Vue Router, Pinia. No Nuxt.
- Tailwind CSS v4: utility classes only. No <style> blocks, no @apply.
- Firebase modular SDK, Cloud Functions 2nd gen on Node 20, Firestore, Storage, Hosting, Auth.
- Zod for validation. Vitest and Vue Test Utils for tests. pdf-lib for PDFs.
- npm with exact versions (--save-exact). Firebase Emulator Suite only; never production.

## Folders
- shared/ : types, Zod schemas, constants, pure logic. No Firebase imports.
- web/src/views/ : one component per route, named XxxView.vue
- web/src/components/ui/ : small generic components
- web/src/components/<feature>/ : feature components
- web/src/stores/ : Pinia stores (setup style)
- web/src/composables/ : useXxx.ts files
- web/src/lib/api/ : the ONLY code that calls Firebase
- web/src/router/ : routes and guards
- functions/src/ : Cloud Functions
- scripts/ : one-off admin scripts
- docs/ : decisions and verification log

## Hard rules
1. One task per session. Do only what the task card says. No extra features, libraries, or refactors.
2. Emulators only. Never touch the production project.
3. Business rules live in shared/ as pure functions with unit tests.
4. Components never import from firebase/*. Only web/src/lib/api/ does.
5. Public link pages get data only from Cloud Functions that return an allow-listed set of fields. Never return email, phone, date of birth, parent info, address, cost, hours, or coach notes on a public page.
6. Raw link tokens are never stored or logged. Store SHA-256 hashes only.
7. Never log names, emails, birthdates, or tokens.
8. Never loosen a security rule to make something work. Stop and ask instead.
9. Dates are 'YYYY-MM-DD' strings. Date math uses UTC functions only.
10. No any, no @ts-ignore, no commented-out code, no unused files.

## Exact vocabulary
- Requirement statuses: not_submitted, submitted, under_review, needs_correction, complete
- Requirement keys: project_plan, project_report, letter_1, letter_2, letter_3, letter_4, statement_of_ambition, rank_application
- Stages: collecting_documents, submitted_to_council, council_approved, bor_scheduled, bor_passed, final_sent_to_council, done
- Link token types: scout, unit, bor
- Urgency: green, yellow, red

## Code style
- Every file starts with a 1 to 3 line comment on what it is for.
- Every exported function has a one-line comment. Comment the why, not the what.
- Descriptive names, no abbreviations. Components about 150 lines at most; functions about 30 lines at most.

## Session protocol
1. Reply first with a plan: files to create or change and commands to run, 10 lines at most. Wait for "go".
2. Implement. Run npm run lint, typecheck, and test in each package you touched. Fix failures. After two failed attempts, stop and ask.
3. Final reply: files changed; commands to verify; a reading guide (3 to 5 files, one sentence each); anything you are unsure about.
```

## Four decisions that remove ambiguity

**D1. Shared code is copied, not linked.** Firebase deploys only the `functions/` folder, so a function that imports `../shared` works locally and then breaks on deploy. Use this setup instead of the “whichever is simpler” choice in T0.5:

- No npm workspaces. `shared/`, `web/`, and `functions/` each have their own `package.json`.
- `web/` imports shared code through a Vite alias `@shared` that points to `../shared/src`.
- `functions/` gets a generated copy at `functions/src/shared`, made by `scripts/syncShared.mjs` (it deletes the folder and copies `shared/src` into it with Node’s `fs.rmSync` and `fs.cpSync`, so it works on Windows too). Add `functions/src/shared/` to `.gitignore`.
- In `functions/package.json`, run the sync script before `build`, before the emulator starts, and before deploy.

**D2. Dates are strings.** Store calendar dates as `YYYY-MM-DD` strings. Store moments (created, updated) as Firestore server timestamps. Compare dates with `Date.UTC`, never with local time, so a scout’s deadline does not shift by a day depending on the computer’s time zone.

**D3. Pinned versions.** Install every package with `--save-exact`, and record the versions in `docs/decisions.md` after T0.5. This stops a surprise upgrade from breaking a later task.

**D4. Leap-day birthdays and the deadline date (confirm with your council).** The plan uses the 18th birthday as `eagleDeadline`. For a scout born on February 29, the playbook uses February 28 of the birthday year, the earlier and safer date. If your council’s rule differs (for example the day before the 18th birthday), change the tests in T1.1 first and the code second.

## Common failures and fixes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `EADDRINUSE` when starting emulators | A previous emulator is still running | Stop it (Ctrl+C in its terminal) or change the port in `firebase.json` |
| Browser shows `permission-denied` | Rules not loaded, or the signed-in user has no `coaches/{uid}` document | Check the Emulator UI Firestore tab; run the seed script (T1.2) |
| `import.meta.env.VITE_...` is `undefined` | Variable name lacks the `VITE_` prefix, or the dev server was not restarted | Rename the variable and restart `npm run dev` |
| Tailwind classes have no effect | Plugin missing in `vite.config.ts`, or `@import "tailwindcss";` missing from `main.css` | Add both, restart the dev server |
| `functions/not-found` when calling a function | Functions not compiled, or the sync script was not run | Run `npm run build` in `functions/`, restart the emulators |
| Type error: file not listed in the project | A file in `shared/` is outside the `include` of `web/tsconfig.app.json` | Add `"../shared/src/**/*"` to `include` |
| Rules tests hang | Emulator is not running | Run tests through `firebase emulators:exec --only firestore "npm test"` |
| Agent edits rules to make a test pass | The agent is guessing | Reject the change; paste the failing test and ask for a fix in the code, not the rules |

## Five-minute review checklist

Run this after every task, before committing.

- [ ] The changed files match the task card. Nothing extra was added (`git status`, `git diff --stat`).
- [ ] `package.json` files changed only if the task installs something, and versions are exact.
- [ ] Lint, typecheck, and tests all pass when you run them yourself, not just when the agent says so.
- [ ] You read the files in the reading guide, and each starts with a purpose comment.
- [ ] No `any`, no `@ts-ignore`, no `console.log` of personal data, no commented-out code.
- [ ] Components contain no business rules and no Firebase imports.
- [ ] Security rules changed only in a task that is about rules.
- [ ] You ran the task’s Verify checklist by hand and ticked each box in the verification log.

## Task cards: Phase 0

Each card gives the exact files, commands, and code the agent needs. The Verify checklist for each task is in the roadmap above. T0.1 is yours to do in the Firebase console.

### Card T0.2: repository and tools

**Files to create:** `.gitignore`, `README.md`, `AGENTS.md` (paste the project brief above).

**Commands:**

```
node -v                                  # must print v20.x
npm install -g firebase-tools
firebase login
mkdir eagle-coach-tracker && cd eagle-coach-tracker
git init
mkdir shared scripts docs
```

**`.gitignore` contents:**

```
node_modules/
dist/
lib/
.firebase/
.env
.env.*
!.env.example
*.log
service-account*.json
functions/src/shared/
```

**Done when:** `git log` shows one commit containing these three files.

### Card T0.3: initialize Firebase

**Command:** `firebase init` (run from the repo root). Answer the prompts like this. Prompt wording changes between CLI versions, so choose by intent.

| Prompt | Answer |
| --- | --- |
| Which features | Firestore, Functions, Hosting, Storage, Emulators |
| Project | Use an existing project, then pick yours |
| Firestore rules and indexes files | Keep the defaults (`firestore.rules`, `firestore.indexes.json`) |
| Functions language | TypeScript |
| ESLint | Yes |
| Install dependencies | Yes |
| Hosting public directory | `web/dist` |
| Single-page app (rewrite all URLs to index.html) | Yes |
| Automatic GitHub builds | No |
| Storage rules file | Keep the default (`storage.rules`) |
| Emulators | Authentication, Functions, Firestore, Hosting, Storage |
| Ports | Keep the defaults (Auth 9099, Functions 5001, Firestore 8080, Hosting 5000, Storage 9199, UI 4000) |
| Emulator UI | Yes |
| Download emulators now | Yes |

**After init, check:** `.firebaserc` names your project, and `functions/package.json` has `"engines": { "node": "20" }`.

**Done when:** `firebase emulators:start` runs and `http://localhost:4000` opens.

### Card T0.4: the Vue app with Tailwind

**Commands (from the repo root):**

```
npm create vue@latest web
cd web
npm install
npm install --save-exact firebase zod tailwindcss @tailwindcss/vite
npm install --save-dev --save-exact prettier-plugin-tailwindcss
```

**Answers for `create-vue`:** project name `web`; TypeScript yes; JSX no; Vue Router yes; Pinia yes; Vitest yes; end-to-end testing no; ESLint yes; Prettier yes.

**Edits:**

1. `vite.config.ts`: add `import tailwindcss from '@tailwindcss/vite'` and put `tailwindcss()` in the `plugins` array after `vue()`.
2. `src/assets/main.css`: replace everything with the single line `@import "tailwindcss";`. Delete `src/assets/base.css` and any import of it.
3. `.prettierrc.json`: add `"plugins": ["prettier-plugin-tailwindcss"]` to the existing settings.
4. `package.json`: rename the script `type-check` to `typecheck`, and add `"test": "vitest run"`.
5. Delete the starter files: everything in `src/components/`, `src/views/AboutView.vue`, and `src/stores/counter.ts`.
6. Create `.env.example` listing `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`, each with an empty value. You create `.env.local` yourself with the real values from the Firebase console.

**`src/lib/firebase.ts`:**

```ts
// Firebase setup. In development this connects to the local emulators, never to production.
import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'
import { getStorage, connectStorageEmulator } from 'firebase/storage'
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions'

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
})

export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export const functions = getFunctions(app)

if (import.meta.env.DEV) {
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, 'localhost', 8080)
  connectStorageEmulator(storage, 'localhost', 9199)
  connectFunctionsEmulator(functions, 'localhost', 5001)
}
```

**Routes in `src/router/index.ts`:** keep the scaffold’s `createRouter` setup and replace the route list with `/` (`HomeView`), `/s/:token` (`ScoutStatusView`), `/u/:token` (`UnitStatusView`), `/b/:token` (`BorView`), and a last route `/:pathMatch(.*)*` (`NotFoundView`). Load every view except `HomeView` with a lazy `() => import(...)`. Each placeholder view is a heading with the view’s name.

**Done when:** the T0.4 Verify checklist in the roadmap passes.

### Card T0.5: shared package and root scripts

**Commands:**

```
cd shared
npm init -y
npm install --save-exact zod
npm install --save-dev --save-exact typescript vitest eslint typescript-eslint
cd ../functions
npm install --save-dev --save-exact vitest
```

**`shared/package.json`:** set `"type": "module"` and scripts `"lint": "eslint src"`, `"typecheck": "tsc --noEmit"`, `"test": "vitest run"`.

**`shared/tsconfig.json`:**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

**`shared/eslint.config.js`:**

```js
import tseslint from 'typescript-eslint'

export default tseslint.config(...tseslint.configs.recommended, {
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/ban-ts-comment': 'error',
  },
})
```

**`shared/src/constants.ts`:**

```ts
// Fixed vocabularies shared by the web app and Cloud Functions. Change them here and nowhere else.
export const REQUIREMENT_STATUSES = ['not_submitted', 'submitted', 'under_review', 'needs_correction', 'complete'] as const
export type RequirementStatus = (typeof REQUIREMENT_STATUSES)[number]

export const REQUIREMENT_KEYS = ['project_plan', 'project_report', 'letter_1', 'letter_2', 'letter_3', 'letter_4', 'statement_of_ambition', 'rank_application'] as const
export type RequirementKey = (typeof REQUIREMENT_KEYS)[number]

export const STAGES = ['collecting_documents', 'submitted_to_council', 'council_approved', 'bor_scheduled', 'bor_passed', 'final_sent_to_council', 'done'] as const
export type Stage = (typeof STAGES)[number]

export const LINK_TOKEN_TYPES = ['scout', 'unit', 'bor'] as const
export type LinkTokenType = (typeof LINK_TOKEN_TYPES)[number]

export const URGENCY_LEVELS = ['green', 'yellow', 'red'] as const
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number]
```

**`shared/src/constants.test.ts`:** assert that `REQUIREMENT_KEYS` has length 8, `STAGES` has length 7, and `REQUIREMENT_STATUSES` has length 5.

**Sharing with `web/` and `functions/` (decision D1):**

- `web/vite.config.ts`: add `resolve: { alias: { '@shared': fileURLToPath(new URL('../shared/src', import.meta.url)) } }` beside the existing `@` alias.
- `web/tsconfig.app.json`: add `"@shared/*": ["../shared/src/*"]` to `paths` and `"../shared/src/**/*"` to `include`.
- `scripts/syncShared.mjs`:

```js
// Copies shared/src into functions/src/shared so a Firebase deploy includes the shared code.
import { cpSync, rmSync } from 'node:fs'

const target = new URL('../functions/src/shared', import.meta.url)
rmSync(target, { recursive: true, force: true })
cpSync(new URL('../shared/src', import.meta.url), target, {
  recursive: true,
  filter: (source) => !source.endsWith('.test.ts'),
})
```

- `functions/package.json` scripts: `"sync-shared": "node ../scripts/syncShared.mjs"`, `"build": "npm run sync-shared && tsc"`, `"typecheck": "npm run sync-shared && tsc --noEmit"`, `"test": "npm run sync-shared && vitest run"`. Keep the generated `lint` script working; if it fails on config version, reuse `shared/eslint.config.js`.

**Root `package.json`** (create it; no workspaces):

```json
{
  "name": "eagle-coach-tracker",
  "private": true,
  "scripts": {
    "lint": "npm --prefix shared run lint && npm --prefix web run lint && npm --prefix functions run lint",
    "typecheck": "npm --prefix shared run typecheck && npm --prefix web run typecheck && npm --prefix functions run typecheck",
    "test": "npm --prefix shared test && npm --prefix web test && npm --prefix functions test"
  }
}
```

**Done when:** `npm test` at the root passes, and a temporary `import { STAGES } from '@shared/constants'` in a web file and `from './shared/constants'` in `functions/src/index.ts` both typecheck (remove them afterward).

### Card T0.6: hello-world function

**`functions/src/index.ts`:**

```ts
// Entry point for Cloud Functions. ping is a connectivity test and is removed in Phase 2.
import { onCall } from 'firebase-functions/v2/https'

export const ping = onCall(() => ({ ok: true, time: new Date().toISOString() }))
```

**Web side:** create `web/src/lib/api/system.ts` exporting `pingServer()`, which calls `httpsCallable(functions, 'ping')` and returns `result.data`. In `HomeView.vue`, add a button that calls it and shows `ok` and `time`, or an error message.

**Done when:** the T0.6 Verify checklist passes with `npm run build` run once in `functions/` before starting the emulators.

### Card T0.7: design tokens and base UI kit

**`src/assets/main.css` after the import line:**

```css
@theme {
  --color-brand-50: #f1f7f2;
  --color-brand-600: #2f6b3a;
  --color-brand-700: #25552e;
  --color-status-not-submitted: #6b7280;
  --color-status-submitted: #2563eb;
  --color-status-under-review: #d97706;
  --color-status-needs-correction: #dc2626;
  --color-status-complete: #16a34a;
  --color-urgency-green: #16a34a;
  --color-urgency-yellow: #ca8a04;
  --color-urgency-red: #dc2626;
  --radius-card: 0.75rem;
}
```

These create classes such as `bg-brand-600`, `text-status-complete`, and `rounded-card`.

**Component props (type each with `defineProps<{ ... }>()`):**

| Component | Props | Events or slots |
| --- | --- | --- |
| `AppButton` | `variant: 'primary' \| 'secondary' \| 'danger'`, `loading?: boolean`, `disabled?: boolean` | default slot, native `click` |
| `AppInput` | `modelValue: string`, `label: string`, `type?: string`, `error?: string` | `update:modelValue` |
| `AppSelect` | `modelValue: string`, `label: string`, `options: { value: string; label: string }[]`, `error?: string` | `update:modelValue` |
| `AppTextarea` | `modelValue: string`, `label: string`, `error?: string` | `update:modelValue` |
| `AppCard` | `title?: string` | default slot |
| `StatusChip` | `status: RequirementStatus` | none |
| `UrgencyBadge` | `level: UrgencyLevel` | none |
| `ProgressBar` | `percent: number` | none |
| `PageShell` | `title: string` | default slot |

**Done when:** the T0.7 Verify checklist in the roadmap passes.

## Task cards: Phase 1A

### Card T1.1: shared types, schemas, and logic

**Files in `shared/src/`:**

- `dates.ts`: `parseIsoDate(iso)` returns UTC milliseconds and throws on invalid input (for example `2010-13-01`); `daysBetween(fromIso, toIso)` returns whole days (to minus from).
- `schemas/coach.ts`, `unit.ts`, `scout.ts`, `project.ts`, `requirement.ts`, `bor.ts`, `activity.ts`, and `index.ts`, each exporting a Zod schema and its inferred type. Use the field lists in the roadmap. Scout names are 1 to 100 characters; emails use `z.string().email()`; phone is optional, 7 to 20 characters of digits, spaces, dashes, parentheses, and `+`; project `cost` and `hours` are numbers of zero or more.
- `logic/eagleDeadline.ts`, `urgency.ts`, `progress.ts`, `readyForCouncil.ts`, `needsAttention.ts`, `canTransition.ts`, each with a sibling `.test.ts`.

**Test cases the tests must contain (these are the expected values):**

`eagleDeadline(dateOfBirth)` returns the same month and day 18 years later (a leap-day birthday gives February 28, per D4):

| Date of birth | Result |
| --- | --- |
| `2010-05-14` | `2028-05-14` |
| `2012-12-31` | `2030-12-31` |
| `2008-02-29` | `2026-02-28` |
| `2010-13-01` | throws an error |

`urgency(deadline, today)` with `today` = `2026-12-22`. Red is 90 days or fewer, or a passed deadline; yellow is 91 to 180 days; green is 181 or more.

| Deadline | Days left | Result |
| --- | --- | --- |
| `2026-12-21` | -1 | `red` |
| `2026-12-22` | 0 | `red` |
| `2027-03-22` | 90 | `red` |
| `2027-03-23` | 91 | `yellow` |
| `2027-06-20` | 180 | `yellow` |
| `2027-06-21` | 181 | `green` |

`progress(requirements)` returns `{ completed, total, percent }` with `percent` rounded to a whole number:

| Input | Result |
| --- | --- |
| empty list | `{ completed: 0, total: 0, percent: 0 }` |
| 3 of 8 complete | `{ completed: 3, total: 8, percent: 38 }` |
| 8 of 8 complete | `{ completed: 8, total: 8, percent: 100 }` |

`readyForCouncil(requirements)`: true only when all 8 keys are present and every one is `complete`. It returns false for 7 of 8 complete, for an empty list, and for a list missing `letter_4`.

`needsAttention(requirements)`: returns only the items with status `needs_correction`, in their original order.

`canTransition(from, to, adminOverride = false)`: true only when `to` is the very next stage. Without the override it is false for skipping a stage, going back, and staying put. With `adminOverride` true, any change to a different stage is allowed.

**Done when:** the T1.1 Verify checklist passes. Read the test names aloud to yourself; each should state one rule you agree with.

### Card T1.2: coach sign-in and allow-list

**Files to create or change:**

- `web/src/lib/api/auth.ts`: `signInWithGoogle()`, `signOutUser()`, `watchAuthState(callback)`, and `fetchCoach(uid)` (returns the coach record or `null`).
- `web/src/stores/auth.ts`: Pinia setup store with `user`, `coach`, and `isLoading`, plus `signIn()` and `signOut()` actions.
- `web/src/router/guards.ts` and `router/index.ts`: the `requireCoach` guard, applied to routes with `meta: { requiresCoach: true }`.
- `web/src/views/HomeView.vue` (sign-in and sign-out buttons), `NotAuthorizedView.vue`, and `AppHomeView.vue` at `/app`.
- `scripts/seedCoach.ts`: run with `npx tsx scripts/seedCoach.ts --uid <uid> --name "<name>" --email <email> --role admin --emulator`. Install `firebase-admin` and `tsx` as root dev dependencies. With `--emulator`, set `FIRESTORE_EMULATOR_HOST=localhost:8080` before initializing; without it, the script must refuse to run unless `--production` is also given.

**Tip for you:** after you sign in once with a fake Google account in the Auth emulator, the Emulator UI Authentication tab shows that user’s uid. Use it for the seed script.

### Card T1.3: Firestore rules, version 1

**Starting skeleton for `firestore.rules`** (the tests, not this text, are the authority):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function isCoach() {
      return signedIn() && exists(/databases/$(database)/documents/coaches/$(request.auth.uid));
    }
    function isAdmin() {
      return isCoach() && get(/databases/$(database)/documents/coaches/$(request.auth.uid)).data.role == 'admin';
    }
    function stageOk(s) {
      return s in ['collecting_documents', 'submitted_to_council', 'council_approved', 'bor_scheduled', 'bor_passed', 'final_sent_to_council', 'done'];
    }

    match /coaches/{uid} {
      allow read: if signedIn() && request.auth.uid == uid;
      allow write: if false;
    }

    match /units/{unitId} {
      allow read: if isCoach() && (isAdmin() || resource.data.coachId == request.auth.uid);
      allow create: if isCoach() && request.resource.data.coachId == request.auth.uid;
      allow update: if isCoach() && resource.data.coachId == request.auth.uid
                    && request.resource.data.coachId == resource.data.coachId;
    }

    match /scouts/{scoutId} {
      allow read: if isCoach() && (isAdmin() || resource.data.coachId == request.auth.uid);
      allow create: if isCoach() && request.resource.data.coachId == request.auth.uid
                    && stageOk(request.resource.data.stage);
      allow update: if isCoach() && resource.data.coachId == request.auth.uid
                    && request.resource.data.coachId == resource.data.coachId
                    && stageOk(request.resource.data.stage);

      match /{subcollection}/{docId} {
        allow read, write: if isCoach()
          && getAfter(/databases/$(database)/documents/scouts/$(scoutId)).data.coachId == request.auth.uid;
      }
    }

    match /accessTokens/{tokenHash} {
      allow read, write: if false;
    }
  }
}
```

**Why `getAfter` and not `get`:** T1.5 creates the scout and its 8 requirement documents in one batch. `get` sees the database before the batch, where the scout does not exist yet, so the requirement writes would be refused. `getAfter` sees the state after the batch.

**Tests to write** (`firestore.rules.test.ts` using `@firebase/rules-unit-testing`; run them with `firebase emulators:exec --only firestore "npm test"`):

- A signed-out user cannot read `units`, `scouts`, or `coaches`.
- A signed-in user with no `coaches` document cannot read or write anything.
- Coach A can create a scout with `coachId` equal to their uid, and cannot create one with another coach’s uid.
- Coach A can create a scout and its 8 requirement documents in a single batch.
- Coach A can read and update their own scout, and cannot change its `coachId`.
- Coach A cannot read Coach B’s scout or its requirement documents.
- Nobody, including an admin, can read or write `accessTokens`.
- A scout with `stage: 'bogus'` is rejected.

### Card T1.4: units

**Files:** `web/src/lib/api/units.ts` (`listUnits(coachId)`, `saveUnit(unit)`), `web/src/composables/useUnits.ts` (loads units, exposes `units`, `isLoading`, `errorMessage`), `web/src/components/units/UnitForm.vue`, `web/src/views/UnitsView.vue`, and the `/app/units` route with `requiresCoach`.

**Notes for the agent:** validate with the shared unit schema before saving; show Zod error messages next to the matching field; set `coachId` from the auth store, never from form input.

### Card T1.5: scouts

**Files:** `web/src/lib/api/scouts.ts` (`listScouts(coachId)`, `getScout(id)`, `createScout(data)`, `updateScout(id, data)`), `web/src/composables/useScouts.ts`, `web/src/components/scouts/ScoutForm.vue`, `web/src/views/ScoutsView.vue`, `web/src/views/ScoutDetailView.vue`, and the routes `/app/scouts` and `/app/scouts/:id`.

**Notes for the agent:**

- `createScout` uses one `writeBatch`: the scout document, then 8 requirement documents at `scouts/{id}/requirements/{key}` with status `not_submitted`, committed together.
- Compute `eagleDeadline` with the shared `eagleDeadline` function on every save. Never accept it from the form.
- Use `serverTimestamp()` for `createdAt` and `updatedAt`, and the stage date (a `YYYY-MM-DD` string, per D2) for `stageDates.collecting_documents`.

Cards for Phase 1B through Phase 5 follow this same format. Ask for the next batch once Phase 1A is verified, so the cards can be adjusted to what was actually built.

## Task cards: Phase 1B (micro-steps)

These cards are cut into numbered sub-steps (S1, S2, ...). Each sub-step is small enough to give to the agent on its own, and each ends with a **Check** you can run. If the agent struggles with a whole card, hand it one sub-step at a time and run the check before moving on. Business rules go into `shared/` first (with tests), then the API wrapper, then the screen.

### Card T1.5b: scout schema additions (do this before T1.6)

Later tasks need a few extra fields, so add them now.

- **S1.** In `shared/src/schemas/scout.ts`, add: `progress` (`{ completed: number, total: number, needsCorrection: number }`), `eagleEarnedDate` (optional `YYYY-MM-DD` string), and optional nullable strings `scoutTokenHash` and `borTokenHash`. In `schemas/unit.ts`, add optional nullable `leaderTokenHash`.
- **S2.** In `schemas/activity.ts`, make `kind` one of `requirement_status`, `stage_change`, `link_issued`, `link_revoked`, `bor_update`, and add optional `key`, `from`, and `to` strings.
- **S3.** In `createScout` (T1.5), set `progress` to `{ completed: 0, total: 8, needsCorrection: 0 }`. If you already created test scouts, delete and recreate them in the emulator.

**Check:** `npm test` passes in `shared/`, and a newly created scout shows a `progress` field in the Emulator UI.

### Card T1.6: requirement checklist with review controls

- **S1. Labels.** Create `shared/src/labels.ts` (or extend it) with `requirementLabels`, a map from each requirement key to its label: `project_plan` is “Project plan (workbook)”, `project_report` is “Project report”, `letter_1` to `letter_4` are “Letter of recommendation 1” to “Letter of recommendation 4”, `statement_of_ambition` is “Statement of ambition”, `rank_application` is “Eagle Scout rank application”. Add `stageLabels`: “Collecting documents”, “Submitted to council”, “Council approved”, “Board of Review scheduled”, “Board of Review passed”, “Final application sent to council”, “Done”. **Check:** a test confirms every key and every stage has a non-empty label.
- **S2. Update rule.** In `schemas/requirement.ts`, add `requirementUpdateSchema` with `status`, `message` (max 500 characters, default empty), and `coachNotes` (max 2000, default empty). If `status` is `needs_correction` and `message.trim()` is empty, fail with the error “Tell the scout what to fix.” on the `message` field. **Check:** tests for needs\_correction with an empty message (fails), a whitespace-only message (fails), a real message (passes), and `complete` with an empty message (passes).
- **S3. Summary helper.** In `logic/progressSummary.ts`, add `progressSummary(requirements)` returning `{ completed, total, needsCorrection }`. **Check:** a test with 3 complete, 2 needs\_correction, and 3 not\_submitted returns `{ completed: 3, total: 8, needsCorrection: 2 }`.
- **S4. API wrapper.** In `web/src/lib/api/requirements.ts`, add `listRequirements(scoutId)` and `saveRequirement(coachUid, scoutId, key, update, previousStatus, nextList)`. `saveRequirement` uses one `writeBatch` that (a) updates the requirement document with the new fields plus `updatedAt: serverTimestamp()` and `updatedBy: coachUid`, (b) updates the scout document’s `progress` with `progressSummary(nextList)` and `updatedAt`, and (c) only when the status changed, adds an `activity` document `{ at, by, kind: 'requirement_status', key, from, to }`. The activity entry never contains the message or the coach notes. **Check:** none yet; this is tested through the UI in S6.
- **S5. Composable.** `web/src/composables/useRequirements.ts` loads the list for a scout and exposes `requirements`, `isLoading`, `errorMessage`, `save(key, update)`, and computed `progress` and `attention` (using the shared functions).
- **S6. Components.** Create `components/scouts/RequirementRow.vue` (label, `StatusChip`, status select, message box shown only for `needs_correction`, coach notes box, Save button, field errors from `requirementUpdateSchema`), `components/scouts/AttentionBanner.vue` (lists items needing correction), and add both plus a `ProgressBar` to `ScoutDetailView.vue`. **Check:** a component test shows that choosing `needs_correction` with an empty message shows the error and does not emit `save`.
- **S7. Verify by hand.** Run the T1.6 Verify checklist in the roadmap.

### Card T1.7: stage transitions

- **S1. Next stage.** In `shared/src/logic/nextStage.ts`, add `nextStage(stage)` returning the following stage or `null` for `done`. **Check:** tests for the first stage, a middle stage, and `done`.
- **S2. Today’s date.** In `web/src/lib/dates.ts`, add `todayIsoLocal()` returning today’s date as `YYYY-MM-DD` using `new Date().toLocaleDateString('en-CA')`. **Check:** a test with fake timers set to a known date.
- **S3. API.** In `web/src/lib/api/stages.ts`, add `advanceStage(coachUid, scoutId, toStage, date, requirements)` using `runTransaction`. Inside the transaction: read the scout, throw “This scout is not at the expected stage. Refresh the page.” unless `canTransition(currentStage, toStage)` is true, throw “Not all requirements are complete.” if `toStage` is `submitted_to_council` and `readyForCouncil(requirements)` is false, then update `stage`, `stageDates.<toStage>` (the date), and `updatedAt`. When `toStage` is `bor_passed`, also set `eagleEarnedDate` to the same date. Add an `activity` document `{ kind: 'stage_change', from, to }`. The transaction is what stops a double click from advancing twice.
- **S4. Components.** `components/scouts/StagePanel.vue` shows the current stage and one button for the next stage. The button for `submitted_to_council` is disabled with the text “Complete all 8 requirements first” in its `title` when the scout is not ready. `components/scouts/StageDialog.vue` asks for the date (defaulting to today). For `bor_passed`, label the field “Board of Review date (this becomes the Eagle earned date)”. **Check:** component tests for the disabled button and for the dialog’s date default.
- **S5. Verify by hand.** Run the T1.7 Verify checklist. Also double-click the confirm button quickly and confirm the stage advanced only once.

**Note:** in the MVP the Firestore rules only check that the stage value is valid; the order of stages is enforced by the app and the transaction. A later hardening task can move the order check into a Cloud Function.

### Card T1.8: coach dashboard

- **S1. Row builder.** In `shared/src/logic/dashboard.ts`, add `buildDashboardRow(scout, unitName, today)` returning `{ scoutId, name, unitId, unitName, stage, percent, outstanding, daysLeft, urgency }`. Compute `percent` from `scout.progress`, `outstanding` as `total - completed`, `daysLeft` with `daysBetween(today, eagleDeadline)`, and `urgency` with the shared `urgency` function. **Check:** a test with a scout that has 3 of 8 complete and a deadline 30 days away returns percent 38, outstanding 5, daysLeft 30, urgency `red`.
- **S2. Sorting.** Add `sortDashboardRows(rows)`: red first, then yellow, then green; within a color, fewer `daysLeft` first. **Check:** with `today` = `2026-12-22` and deadlines `2028-01-26` (green), `2027-01-21` (red), and `2027-05-21` (yellow), the order is red, yellow, green. Two red rows with 10 and 20 days left sort 10 first.
- **S3. Filtering.** Add `filterDashboardRows(rows, { unitId, stage, hideDone })`, where an empty filter value means “all”. **Check:** tests for each filter alone and combined, including `hideDone` removing only scouts at stage `done`.
- **S4. Composable.** `useDashboard.ts` loads scouts and units (no per-scout requirement reads, because `progress` is stored on the scout), builds the rows, and exposes sorted and filtered rows plus the filter state.
- **S5. UI.** `components/scouts/DashboardTable.vue` shows the columns listed in the roadmap with `UrgencyBadge` and `ProgressBar`, rows link to `/app/scouts/:id`, and `DashboardFilters.vue` holds the unit dropdown, stage dropdown, and hide-done toggle. Replace the `AppHomeView` placeholder with the dashboard. **Check:** the T1.8 Verify checklist.

### Card T1.9: link tokens on the server

All of this is in `functions/`. Test the core logic against the Firestore emulator by calling the core functions directly, not the callable wrappers.

- **S1. Admin setup.** `functions/src/admin.ts` initializes the Admin SDK once and exports `db`. In `index.ts`, call `setGlobalOptions({ region: 'us-central1', maxInstances: 10 })`. Use the same region on the web side if you pass one to `getFunctions`.
- **S2. Token helpers.** `functions/src/tokens/tokenHelpers.ts`:

```ts
// Creating and hashing link tokens. Only the hash is ever stored.
import { createHash, randomBytes } from 'node:crypto'

/** Returns a new random token: 32 random bytes, URL-safe. */
export function createToken(): string {
  return randomBytes(32).toString('base64url')
}

/** Returns the SHA-256 hex digest used as the document id in accessTokens. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}
```

**Check:** tests that two tokens differ, a token is 43 characters, `hashToken` is deterministic, and the hash is 64 hex characters.

- **S3. Input schema.** In `shared/src/schemas/link.ts`, add `linkRequestSchema = z.object({ type: z.enum(LINK_TOKEN_TYPES), targetId: z.string().min(1) })`.
- **S4. Issue and revoke logic.** `functions/src/tokens/links.ts` exports `issueLinkCore(db, coachUid, request)` and `revokeLinkCore(db, coachUid, request)`:
  1. Confirm `coaches/{coachUid}` exists, otherwise throw `permission-denied`.
  2. Load the target: the `units` document for type `unit`, the `scouts` document for `scout` and `bor`. Throw `permission-denied` if it is missing or its `coachId` is not the caller (admins may pass).
  3. Find active tokens with equality filters `type`, `targetId`, and `revokedAt == null`, and set their `revokedAt` to now.
  4. For issue: create a token, write `accessTokens/{hash}` with `{ type, targetId, coachId, createdAt, revokedAt: null }`, store the hash on the target (`scoutTokenHash`, `borTokenHash`, or `leaderTokenHash`), add an `activity` entry (`link_issued`, with no token), and return `{ token }`. For revoke: set the stored hash field to `null` and add `link_revoked`.
  5. Do all writes in one batch.
- **S5. Callable wrappers.** In `index.ts`, export `issueLink` and `revokeLink` with `onCall`. Reject unauthenticated calls with `unauthenticated`, parse input with `linkRequestSchema` (bad input becomes `invalid-argument`), and call the core function. Never log the request data.
- **S6. Tests** (Firestore emulator, `firebase emulators:exec --only firestore "npm test"` in `functions/`):
  - Issuing twice leaves exactly one active token, and it is the second one.
  - The raw token string appears in no Firestore document (search every document’s JSON).
  - Coach A cannot issue a link for coach B’s scout.
  - A caller with no `coaches` document is refused.
  - Revoking sets the stored hash to `null` and marks the token revoked.

### Card T1.10: link panel in the coach UI

- **S1. Link path helper.** In `shared/src/linkPath.ts`, add `linkPath(type, token)` returning `/s/<token>`, `/u/<token>`, or `/b/<token>`. **Check:** a test for each type.
- **S2. API.** `web/src/lib/api/links.ts` exports `issueLink(type, targetId)` returning the token string and `revokeLink(type, targetId)`, both through `httpsCallable`.
- **S3. Component.** `components/links/LinkPanel.vue` takes props `type`, `targetId`, and `hasActiveLink`. It has a Generate button, a Revoke button with a confirmation step, and, after generating, the full URL (`window.location.origin` plus `linkPath(...)`) with a Copy button and the warning text from the roadmap. Keep the token only in the component’s local state. Do not put it in Pinia, `localStorage`, or the URL, and clear it when the panel unmounts. **Check:** a component test that mocks `issueLink`, clicks Generate, and sees the URL and the warning.
- **S4. Use it.** Add the panel to `ScoutDetailView.vue` (type `scout`, active when `scoutTokenHash` is set). **Check:** the T1.10 Verify checklist.

### Card T1.11: scout status function and page

- **S1. The allow-list shape.** In `shared/src/schemas/scoutStatus.ts`, define `scoutStatusSchema` as a strict Zod object: `displayName` (string), `stage`, `stageDates` (record of stage to date string), `requirements` (array of `{ key, label, status, message }`), and `progress` (`{ completed, total, percent }`). Nothing else. **Check:** a test that parsing an object with an extra `email` field fails.
- **S2. Builder.** `functions/src/status/buildScoutStatus.ts` exports `buildScoutStatus(scout, requirements)` that creates the object **field by field**, never by spreading a document. `displayName` is the first name plus the last initial and a period (for example “Alex R.”). Each requirement’s `message` is the stored message only when its status is `needs_correction`, otherwise an empty string. `coachNotes` is never read. The result goes through `scoutStatusSchema.parse`. **Check:** a test that builds a status from a scout carrying email, phone, birthdate, parent fields, project fields, and coach notes, then asserts that the JSON string of the result contains none of those values.
- **S3. Throttle.** `functions/src/status/failureThrottle.ts` exports a class with `recordFailure(key)` and `isBlocked(key)`, taking an injectable clock. It blocks a key after 20 failures inside 10 minutes and unblocks it when the window ends. **Check:** tests for 19 failures (not blocked), 20 (blocked), and blocked then unblocked after 10 minutes of fake time.
- **S4. Lookup and callable.** `getScoutStatus` hashes the token, loads `accessTokens/{hash}`, and requires that it exists, has type `scout`, and has `revokedAt` equal to `null`. It then loads the scout and its requirements and returns `buildScoutStatus(...)`. Every failure (missing, revoked, wrong type, throttled, bad input) throws the same `HttpsError('not-found', 'Link not valid')`. The throttle key is the caller’s IP address from `request.rawRequest.ip`. **Check:** emulator tests for a valid token, a changed character, a revoked token, a `bor` token used here, and identical error messages in all four failure cases.
- **S5. Web API and composable.** `web/src/lib/api/status.ts` exports `fetchScoutStatus(token)`. `composables/useScoutStatus.ts` exposes `status`, `isLoading`, and `isInvalid`.
- **S6. Components.** `components/status/StageTimeline.vue` (completed, current, upcoming, with dates), `RequirementChecklist.vue` (label plus `StatusChip`), and `NeedsAttentionBox.vue` (the correction messages, hidden when there are none). Build `ScoutStatusView.vue` from them, with the header, the note “To submit documents, send them to your Eagle coach.”, and a “Link not valid” screen. Design it mobile-first.
- **S7. Headers.** In `firebase.json`, under `hosting`, add a `headers` entry for each of `/s/**`, `/u/**`, and `/b/**` with `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer`, and `Cache-Control: no-store`. Add `<meta name="robots" content="noindex,nofollow">` to `web/index.html`.
- **S8. Verify by hand.** Run the T1.11 Verify checklist, and check the network response in your browser’s developer tools for forbidden fields.

Cards for Phase 2 through Phase 5 follow this format and are best written after Phase 1B is verified, so they match what was actually built.
