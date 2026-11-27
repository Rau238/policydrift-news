# `@newsfree365/scraper`

Playwright-based live Cricket & Football data collector consumed on-demand and on-schedule by `@newsfree365/api` (`apps/api`).

## Commands

- Cricket live scores: `python -m cricbuzz_scraper.cli live`
- Cricket single match: `python -m cricbuzz_scraper.cli score <match_id>`
- Football live & recent: `python -m cricbuzz_scraper.cli football`
- Football single match: `python -m cricbuzz_scraper.cli football-match <match_id>`
