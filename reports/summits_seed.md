# Summits Seed Report

- **Seed file**: `apps/api/db/seeds/008_summits.sql`
- **Rows inserted**: 29
- **Rows updated**: 0 (all 10 pre-existing rows already had valid non-null required fields, descriptions, source URLs, and `status` matching `CURDATE()`)
- **Total rows in `summits`**: 39
  - `completed`: 29
  - `upcoming`: 10
  - `ongoing`: 0

## Verification
- **Required fields non-null/non-empty** (`name`, `summit_type`, `host_country`, `location`, `start_date`, `participating_countries`, `status`, `description`, `source_url`): 0 missing
- **Duplicate `(name, start_date)`**: 0
- **Status consistency with `CURDATE()`**: Verified across all 39 rows

## Remaining Gaps
- `reports/db_audit.json` was not present in the workspace, so the initial audit was performed directly against the `summits` table via `apps/api/src/db/pool.js`.
- The 10 pre-existing rows from `008_summits.sql` migration use relative `CURDATE() + INTERVAL` dates (`2026-12` to `2027-04`) and remain `upcoming`.
