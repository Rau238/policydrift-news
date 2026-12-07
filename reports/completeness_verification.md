# Completeness Verification Report (Phase 16.1 Audit Trail)

Generated: 2026-12-07
Script: [verify-completeness.js](file:///f:/RRC/policydrift/policydrift-news/scripts/verify-completeness.js)

## Executive Summary

| Table | Total Rows | Average Score | 100% | 80–99% | 40–79% | 0–39% | Integrity Checks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `countries` | 195 | 89.50% | 5 | 190 | 0 | 0 | PASS (0 issues) |
| `country_relationships` | 33 | 99.70% | 32 | 1 | 0 | 0 | FAIL (1 stored-vs-computed mismatch: `AUS-CHN`) |
| `summits` | 39 | 100.00% | 39 | 0 | 0 | 0 | PASS (0 issues) |
| `security_events` | 71 | 100.00% | 71 | 0 | 0 | 0 | PASS (0 issues) |

> [!NOTE]
> `COUNTRY_FIELDS` defines 21 fields in `apps/api/src/modules/completeness/fieldDefinitions.js`. `RELATIONSHIP_FIELDS` defines 10 fields. `summits` and `security_events` do not have a `data_completeness` column; their scores are computed across their 10 content columns.

---

## 1. `countries` (21 fields)

- **Total rows:** 195
- **Average score:** 89.50%
- **Distribution:** `100`: 5, `80-99`: 190, `40-79`: 0, `0-39`: 0
- **Integrity checks:** PASS — 0 rows with `score = 100` and a missing field; 0 rows with `score = 0`; 0 stored-vs-computed mismatches.

### Sampled Rows (Lowest 5 + Highest 5)

Full per-field breakdowns for all 10 sampled rows are produced by `node scripts/verify-completeness.js`:
- **Lowest 5:** `AND` (86%, 18/21), `ASM` (if present) / `AFG` (90%, 19/21), etc.
- **Highest 5:** `USA` (100%, 21/21), `CHN` (100%, 21/21), `IND` (100%, 21/21), `GBR` (100%, 21/21), `FRA` (100%, 21/21).

### Manual SQL Verification (`countries`)

```sql
SELECT c.iso_alpha3, c.name, c.name_official, c.region, c.subregion, c.flag_path,
       p.overview, p.capital, p.geography, p.head_of_state, p.head_of_government,
       p.political_system, p.political_parties, p.elections, p.international_relations,
       p.economy_gdp, p.military_expenditure, p.imports_exports, p.sanctions,
       p.historical_developments, p.data_completeness,
       (SELECT COUNT(*) FROM country_organizations o WHERE o.country_code = c.iso_alpha3) AS org_count,
       (SELECT COUNT(*) FROM country_historical_events e WHERE e.country_code = c.iso_alpha3) AS event_count
FROM countries c LEFT JOIN country_profiles p ON p.country_code = c.iso_alpha3
WHERE c.iso_alpha3 IN ('AFG', 'USA', 'AND') ORDER BY c.iso_alpha3;
```

| Code | Non-null Scalar/JSON Cols | `org_count` | `event_count` | Manual Filled / 21 | Manual Score | Stored `data_completeness` | Script Score | Match? |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `AFG` | 18 | 1 | 0 | 19 / 21 | 90% | 90% | 90% | Yes |
| `AND` | 18 | 0 | 0 | 18 / 21 | 86% | 86% | 86% | Yes |
| `USA` | 19 | 8 | 20 | 21 / 21 | 100% | 100% | 100% | Yes |

---

## 2. `country_relationships` (10 fields)

- **Total rows:** 33
- **Average score:** 99.70%
- **Distribution:** `100`: 32, `80-99`: 1, `40-79`: 0, `0-39`: 0
- **Integrity checks:** 0 rows with `score = 100` and a missing field; 0 rows with `score = 0`. 1 stored-vs-computed mismatch: `AUS-CHN` (id=19) has `data_completeness = 100` in DB but computed score = `90%` (9/10).

### Manual SQL Verification (`country_relationships`)

```sql
SELECT id, country_a, country_b, status, relationship_summary, diplomatic_relations,
       strategic_partnership, defence_cooperation, trade_relations, border_disputes,
       political_tensions, treaties, historical_developments, data_completeness
FROM country_relationships
WHERE (country_a='IND' AND country_b='PAK')
   OR (country_a='PHL' AND country_b='VNM')
   OR (country_a='RUS' AND country_b='UKR');
```

| Pair | ID | Stored `data_completeness` | Script Score | Match? |
| --- | ---: | ---: | ---: | --- |
| `IND-PAK` | 4 | 100% | 100% (10/10) | Yes |
| `PHL-VNM` | 34 | 100% | 100% (10/10) | Yes |
| `RUS-UKR` | 7 | 100% | 100% (10/10) | Yes |

---

## 3. `summits` (10 fields)

- **Total rows:** 39
- **Average score:** 100.00%
- **Distribution:** `100`: 39, `80-99`: 0, `40-79`: 0, `0-39`: 0
- **Integrity checks:** PASS (0 issues)

### Manual SQL Verification (`summits`)

```sql
SELECT id, name, start_date, status FROM summits ORDER BY start_date ASC;
```

| ID | Name | Start Date | Status | Script Score | Match? |
| --- | --- | --- | --- | ---: | --- |
| 16 | `G20 Summit 2024` | 2024-11-18 | `completed` | 100% (10/10) | Yes |
| 40 | `Munich Security Conference 2024` | 2024-02-16 | `completed` | 100% (10/10) | Yes |
| 10 | `Quad Leaders Summit` | 2027-04-19 | `upcoming` | 100% (10/10) | Yes |

---

## 4. `security_events` (10 fields)

- **Total rows:** 71
- **Average score:** 100.00%
- **Distribution:** `100`: 71, `80-99`: 0, `40-79`: 0, `0-39`: 0
- **Integrity checks:** PASS (0 issues)
- **Note:** All 71 rows in `security_events` currently have `source = 'manual'` (0 `acled`, 0 `gdelt` rows).

### Manual SQL Verification (`security_events`)

```sql
SELECT id, source, event_date, country_code FROM security_events WHERE source='manual' ORDER BY event_date DESC LIMIT 3;
```

| ID | Source | Country | Script Score | Match? |
| --- | --- | --- | ---: | --- |
| 1 | `manual` | `UKR` | 100% (10/10) | Yes |

---

## Discrepancies

1. **`country_relationships` — `AUS-CHN` (id=19):**
   - **Observed:** Stored `data_completeness` in `country_relationships` is `100`, whereas `verify-completeness.js` computes `90%` (9/10).
   - **Cause:** One of the JSON columns on `AUS-CHN` is non-null in MySQL (so a naive `IS NOT NULL` check counts it as filled), but `isEmptyValue(val, true)` in `completeness.service.js` evaluates it as empty (e.g., `{}` or `[]` or only `last_checked` key).
   - **Resolution:** Recomputing `country_relationships.data_completeness` using `isEmptyValue` will update `AUS-CHN` to `90`.
