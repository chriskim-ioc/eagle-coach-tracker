# Decisions log

Technical decisions and deviations from the plan, recorded here so future sessions can rely on them.

## D1. Shared code is copied, not linked

`shared/`, `web/`, and `functions/` each have their own `package.json`. No npm workspaces.

- `web/` imports shared code through a Vite alias `@shared` pointing to `../shared/src`.
- `functions/` gets a generated copy at `functions/src/shared`, produced by `scripts/syncShared.mjs`, which deletes the folder and copies `shared/src` into it. `functions/src/shared/` is gitignored.
- The sync script runs before `build`, before the emulator starts, and before deploy.

## D2. Dates are strings

Calendar dates are stored as `YYYY-MM-DD` strings. Moments (created, updated) are Firestore server timestamps. All date math uses `Date.UTC`, never local time, so a deadline cannot shift by a day depending on the machine's time zone.

## D3. Pinned versions

Packages are installed with `--save-exact`. Pinned versions are recorded in `docs/decisions.md` after T0.5.

## D4. Leap-day birthdays

A scout born on February 29 has `eagleDeadline` of February 28 in the birthday year (the earlier, safer date). Confirm against your council's rule.

## D5. PDF generation

After BOR is passed, we want to generate a couple of PDF documents. The PDF source files are "Eagle_Advancement_Report_template.pdf" and "Eagle_Info_Card_2025_template.pdf". They're stored in the 

For the template file "Eagle_Advancement_Report_template.pdf" 
Field: unit_number
Field: district
Field: leader
Field: address
Field: city
Field: state
Field: zip
Field: expiration_date
Field: board_1
Field: board_2
Field: scout_name
Field: bor_date
Field: project_description
Field: beneficiary
Field: hours
Field: cost


"Eagle_Info_Card_2025_template.pdf". 
Field: scout_name
Field: bor_date
Field: unit
Field: district
Field: project_description
Field: beneficiary
Field: beneficiary_address
Field: parent_name_email
Field: hours
Field: cost