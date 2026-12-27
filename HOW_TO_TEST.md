
 Great! Let's test the Phase 1A MVP with the emulators. Here's the complete testing workflow:

 Phase 1A Testing Workflow

 ### 1. Start the Emulators

 ```bash
   # From the project root
   npm run emulators
 ```

 This will start:
 - Auth emulator on port 9099
 - Functions emulator on port 5001
 - Firestore emulator on port 8080
 - Hosting emulator on port 5002
 - Storage emulator on port 9199
 - Emulator UI on port 4000

 ### 2. Build and Serve the Web App

 In a new terminal:

 ```bash
   cd web
   npm run build
   cd ..
   firebase emulators:start --only hosting --project eagle-coach-tracker
 ```

 Or if the emulators are already running, just build:

 ```bash
   cd web && npm run build
 ```

 ### 3. Seed a Coach Account

 You need a coach account in the database. Run:

 ```bash
   # Sign in with a Google account first at http://127.0.0.1:9099
   # Then copy the UID from the Emulator UI and run:

   npx tsx scripts/seedCoach.ts --uid <YOUR_UID> --name "Test Coach" --email coach@example.com --role admin --emulator
 ```

 ### 4. Test the Full Workflow

 #### A. Sign In and Access Coach Dashboard

 1. Open http://127.0.0.1:5002 in your browser
 2. Click "Sign In with Google"
 3. Sign in with your test account
 4. You should see the coach dashboard

 #### B. Create a Unit

 1. Click "Units" button
 2. Click "Add Unit"
 3. Fill in troop number and unit name
 4. Save the unit

 #### C. Create a Scout

 1. Click "Scouts" button
 2. Click "Add Scout"
 3. Fill in scout information:
     - Name
     - Unit (select the unit you created)
     - Birthdate
     - Email, phone, parent info (optional)
 4. Save the scout

 #### D. Update Requirements

 1. Click on the scout's name to view details
 2. For each requirement, change the status dropdown:
     - Try "submitted", "under_review", "needs_correction", "complete"
     - For "needs_correction", you must add a message
 3. Click "Save" for each requirement
 4. Watch the progress bar update

 #### E. Test Stage Transitions

 1. Complete all 8 requirements
 2. Click "Move to submitted to council"
 3. Enter a date in the dialog
 4. Confirm the transition
 5. Verify the stage changed

 #### F. Generate a Link

 1. On the scout detail page, find the "Status Link" panel
 2. Click "Generate link"
 3. Copy the URL (it's shown only once!)
 4. The URL should look like: http://127.0.0.1:5002/s/<token>

 #### G. Test Public Scout Status Page

 1. Open a private/incognito browser window
 2. Paste the generated link
 3. You should see:
     - Scout's first name and last initial
     - Current stage
     - Progress bar
     - Requirements checklist with status chips
     - "Needs Attention" box if any items need correction
 4. Verify NO personal information is shown (email, phone, birthdate, parent info)

 #### H. Test Link Revocation

 1. Go back to the coach view (signed in)
 2. Click "Revoke link"
 3. Confirm the revocation
 4. Try the link again in the private window
 5. It should show "Link Not Valid"

 #### I. Test Throttling (Optional)

 1. Try accessing an invalid link 20+ times rapidly
 2. After 20 failures, it should still show "Link not valid" (throttled)

 ### 5. Verify Security Rules

 Check the Emulator UI at http://127.0.0.1:4000:
 - Firestore: Verify data structure matches the schema
 - Access Tokens: Verify only hashes are stored (no raw tokens)
 - Scouts: Verify scoutTokenHash field is set correctly

 ### 6. Check Network Responses

 In the private browser window with the scout status page open:
 1. Open DevTools → Network tab
 2. Look at the getScoutStatus call
 3. Verify the response contains ONLY:
     - firstName, lastInitial
     - stage, stageDates
     - requirements (with label, status, message)
     - progress
 4. Verify NO forbidden fields: email, phone, birthdate, parentName, parentEmail, coachNotes

 ### 7. Test SEO Headers

 In the private browser window:
 1. Open DevTools → Network tab
 2. Click on the main document request
 3. Check Response Headers for:
     - X-Robots-Tag: noindex, nofollow
     - Referrer-Policy: no-referrer

 ### 8. View Page Source

 In the private browser window:
 1. Right-click → View Page Source
 2. Search for <meta name="robots"
 3. Verify it contains noindex,nofollow

 Expected Results

 ✅ Coach can sign in and see the dashboard

 ✅ Can create units and scouts

 ✅ Can update requirements with status changes

 ✅ Progress bar updates as requirements are completed

 ✅ Stage transitions work with date dialog

 ✅ Link generation works and shows URL once

 ✅ Public page loads without sign-in

 ✅ Only safe data shown (no PII)

 ✅ Link revocation works and invalidates the link

 ✅ SEO headers present (noindex, referrer-policy)

 ✅ Throttling works after 20 failed attempts

 Troubleshooting

 If you get "Link not valid":
 - Check the token hash exists in Firestore (Emulator UI)
 - Verify the token hasn't been revoked
 - Check the token type is 'scout'

 If the public page doesn't load:
 - Verify the hosting emulator is running on port 5002
 - Check the browser console for errors
 - Verify the Cloud Functions emulator is running

 If you can't sign in:
 - Verify the coach document exists in Firestore
 - Check the Auth emulator is running on port 9099
 - Try signing out and back in
