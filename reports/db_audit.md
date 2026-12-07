# NewsFree365 MariaDB Field Audit
Generated: 2026-12-07T06:29:22.603Z

## 1. Table Inventory
| Table | Rows | Columns |
| --- | ---: | ---: |
| `audit_logs` | 0 | 7 |
| `calendar_events` | 395 | 35 |
| `countries` | 195 | 18 |
| `country_historical_events` | 200 | 5 |
| `country_organizations` | 426 | 4 |
| `country_profiles` | 195 | 20 |
| `country_relationship_events` | 264 | 9 |
| `country_relationship_metrics` | 99 | 8 |
| `country_relationships` | 33 | 16 |
| `country_sources` | 0 | 6 |
| `data_quality_warnings` | 0 | 5 |
| `news_newsletter_dispatches` | 0 | 8 |
| `news_newsletter_subscribers` | 0 | 8 |
| `news_poll_votes` | 0 | 5 |
| `news_polls` | 1 | 8 |
| `news_push_subscriptions` | 0 | 9 |
| `news_quiz_questions` | 5 | 14 |
| `news_social_posts_log` | 0 | 11 |
| `news_sources` | 185 | 22 |
| `pending_updates` | 0 | 10 |
| `post_events` | 0 | 8 |
| `post_metrics` | 9627 | 22 |
| `posts` | 9627 | 46 |
| `relationship_events` | 0 | 11 |
| `relationship_metrics` | 0 | 8 |
| `security_events` | 39 | 12 |
| `summits` | 10 | 13 |
| `sync_failures` | 0 | 7 |
| `sync_jobs` | 0 | 7 |
| `trends_topics` | 105 | 12 |

## 2. Top 20 Gaps (Lowest % Filled)
| Table | Column | Type | Total | Nulls | Empties | Empty JSON | % Filled |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| `posts` | `tags` | `longtext` | 9627 | 9627 | 0 | 0 | 0% |
| `posts` | `rejection_reason` | `text` | 9627 | 9627 | 0 | 0 | 0% |
| `posts` | `approved_by` | `varchar(128)` | 9627 | 9627 | 0 | 0 | 0% |
| `calendar_events` | `symbol` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `quarter` | `varchar(32)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `estimate_eps` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `estimate_revenue` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `issue_size` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `price_band` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `lot_size` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `subscription_status` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `amount` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `record_date` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `yield_percent` | `varchar(32)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `description` | `text` | 395 | 395 | 0 | 0 | 0% |
| `countries` | `name_local` | `varchar(150)` | 195 | 195 | 0 | 0 | 0% |
| `country_profiles` | `geography` | `longtext` | 195 | 195 | 0 | 0 | 0% |
| `country_profiles` | `military_expenditure` | `longtext` | 195 | 195 | 0 | 0 | 0% |
| `news_sources` | `api_url` | `varchar(2048)` | 185 | 185 | 0 | 0 | 0% |
| `news_sources` | `logo` | `varchar(2048)` | 185 | 185 | 0 | 0 | 0% |

## 3. Per-Column Completeness
| Table | Column | Type | Total | Nulls | Empties | Empty JSON | % Filled |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| `audit_logs` | `actor_id` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `audit_logs` | `action` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `audit_logs` | `entity` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `audit_logs` | `entity_id` | `varchar(128)` | 0 | 0 | 0 | 0 | 0% |
| `audit_logs` | `diff` | `longtext` | 0 | 0 | 0 | 0 | 0% |
| `calendar_events` | `id` | `varchar(128)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `event_type` | `varchar(32)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `category` | `varchar(64)` | 395 | 3 | 0 | 0 | 99.2% |
| `calendar_events` | `title` | `varchar(255)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `country` | `varchar(16)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `country_name` | `varchar(64)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `flag` | `varchar(32)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `authority` | `varchar(255)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `event_time` | `varchar(64)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `impact` | `varchar(16)` | 395 | 0 | 0 | 0 | 100% |
| `calendar_events` | `forecast` | `varchar(64)` | 395 | 323 | 0 | 0 | 18.2% |
| `calendar_events` | `previous` | `varchar(64)` | 395 | 164 | 0 | 0 | 58.5% |
| `calendar_events` | `actual` | `varchar(64)` | 395 | 328 | 0 | 0 | 17% |
| `calendar_events` | `unit` | `varchar(64)` | 395 | 33 | 0 | 0 | 91.6% |
| `calendar_events` | `session_status` | `varchar(255)` | 395 | 365 | 0 | 0 | 7.6% |
| `calendar_events` | `exchanges` | `text` | 395 | 365 | 0 | 0 | 7.6% |
| `calendar_events` | `symbol` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `quarter` | `varchar(32)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `estimate_eps` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `estimate_revenue` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `issue_size` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `price_band` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `lot_size` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `subscription_status` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `amount` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `record_date` | `varchar(64)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `yield_percent` | `varchar(32)` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `description` | `text` | 395 | 395 | 0 | 0 | 0% |
| `calendar_events` | `source_url` | `varchar(512)` | 395 | 68 | 0 | 0 | 82.8% |
| `countries` | `name_en` | `varchar(150)` | 195 | 0 | 0 | 0 | 100% |
| `countries` | `name_local` | `varchar(150)` | 195 | 195 | 0 | 0 | 0% |
| `countries` | `region` | `varchar(80)` | 195 | 0 | 0 | 0 | 100% |
| `countries` | `subregion` | `varchar(80)` | 195 | 0 | 0 | 0 | 100% |
| `countries` | `flag_url` | `varchar(500)` | 195 | 0 | 0 | 0 | 100% |
| `countries` | `name` | `varchar(150)` | 195 | 0 | 0 | 0 | 100% |
| `countries` | `flag_path` | `varchar(500)` | 195 | 0 | 0 | 0 | 100% |
| `countries` | `name_official` | `varchar(200)` | 195 | 0 | 0 | 0 | 100% |
| `country_historical_events` | `event_title` | `varchar(255)` | 200 | 0 | 0 | 0 | 100% |
| `country_historical_events` | `description` | `text` | 200 | 0 | 0 | 0 | 100% |
| `country_organizations` | `org_name` | `varchar(120)` | 426 | 0 | 0 | 0 | 100% |
| `country_profiles` | `overview` | `longtext` | 195 | 4 | 0 | 0 | 97.9% |
| `country_profiles` | `capital` | `varchar(120)` | 195 | 175 | 0 | 0 | 10.3% |
| `country_profiles` | `geography` | `longtext` | 195 | 195 | 0 | 0 | 0% |
| `country_profiles` | `head_of_state` | `varchar(200)` | 195 | 175 | 0 | 0 | 10.3% |
| `country_profiles` | `head_of_government` | `varchar(200)` | 195 | 188 | 0 | 0 | 3.6% |
| `country_profiles` | `political_system` | `longtext` | 195 | 4 | 0 | 0 | 97.9% |
| `country_profiles` | `political_parties` | `longtext` | 195 | 185 | 0 | 0 | 5.1% |
| `country_profiles` | `elections` | `longtext` | 195 | 194 | 0 | 0 | 0.5% |
| `country_profiles` | `economy_gdp` | `longtext` | 195 | 175 | 0 | 0 | 10.3% |
| `country_profiles` | `military_expenditure` | `longtext` | 195 | 195 | 0 | 0 | 0% |
| `country_profiles` | `imports_exports` | `longtext` | 195 | 23 | 0 | 0 | 88.2% |
| `country_profiles` | `international_relations` | `longtext` | 195 | 175 | 0 | 0 | 10.3% |
| `country_profiles` | `sanctions` | `longtext` | 195 | 0 | 0 | 0 | 100% |
| `country_profiles` | `historical_developments` | `longtext` | 195 | 4 | 0 | 171 | 10.3% |
| `country_relationship_events` | `title` | `varchar(300)` | 264 | 0 | 0 | 0 | 100% |
| `country_relationship_events` | `description` | `text` | 264 | 0 | 0 | 0 | 100% |
| `country_relationship_events` | `source_url` | `varchar(500)` | 264 | 160 | 0 | 0 | 39.4% |
| `country_relationships` | `relationship_summary` | `longtext` | 33 | 0 | 0 | 0 | 100% |
| `country_relationships` | `diplomatic_relations` | `longtext` | 33 | 0 | 0 | 0 | 100% |
| `country_relationships` | `strategic_partnership` | `longtext` | 33 | 0 | 0 | 0 | 100% |
| `country_relationships` | `defence_cooperation` | `longtext` | 33 | 0 | 0 | 0 | 100% |
| `country_relationships` | `trade_relations` | `longtext` | 33 | 0 | 0 | 0 | 100% |
| `country_relationships` | `border_disputes` | `longtext` | 33 | 0 | 0 | 0 | 100% |
| `country_relationships` | `political_tensions` | `longtext` | 33 | 0 | 0 | 0 | 100% |
| `country_relationships` | `treaties` | `longtext` | 33 | 0 | 0 | 1 | 97% |
| `country_relationships` | `historical_developments` | `longtext` | 33 | 0 | 0 | 0 | 100% |
| `country_sources` | `field_name` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `country_sources` | `source_name` | `varchar(120)` | 0 | 0 | 0 | 0 | 0% |
| `country_sources` | `source_url` | `varchar(512)` | 0 | 0 | 0 | 0 | 0% |
| `data_quality_warnings` | `entity_type` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `data_quality_warnings` | `entity_id` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `data_quality_warnings` | `message` | `text` | 0 | 0 | 0 | 0 | 0% |
| `news_newsletter_dispatches` | `subject` | `varchar(255)` | 0 | 0 | 0 | 0 | 0% |
| `news_newsletter_dispatches` | `headline` | `varchar(255)` | 0 | 0 | 0 | 0 | 0% |
| `news_newsletter_dispatches` | `story_ids` | `longtext` | 0 | 0 | 0 | 0 | 0% |
| `news_newsletter_subscribers` | `email` | `varchar(255)` | 0 | 0 | 0 | 0 | 0% |
| `news_newsletter_subscribers` | `name` | `varchar(128)` | 0 | 0 | 0 | 0 | 0% |
| `news_newsletter_subscribers` | `frequency` | `varchar(32)` | 0 | 0 | 0 | 0 | 0% |
| `news_newsletter_subscribers` | `unsubscribe_token` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `news_poll_votes` | `option_id` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `news_poll_votes` | `voter_hash` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `news_polls` | `question` | `varchar(500)` | 1 | 0 | 0 | 0 | 100% |
| `news_polls` | `category` | `varchar(64)` | 1 | 0 | 0 | 0 | 100% |
| `news_polls` | `options` | `longtext` | 1 | 0 | 0 | 0 | 100% |
| `news_push_subscriptions` | `endpoint` | `varchar(768)` | 0 | 0 | 0 | 0 | 0% |
| `news_push_subscriptions` | `p256dh` | `varchar(255)` | 0 | 0 | 0 | 0 | 0% |
| `news_push_subscriptions` | `auth` | `varchar(255)` | 0 | 0 | 0 | 0 | 0% |
| `news_push_subscriptions` | `user_agent` | `varchar(512)` | 0 | 0 | 0 | 0 | 0% |
| `news_push_subscriptions` | `ip_address` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `news_quiz_questions` | `edition_date` | `varchar(32)` | 5 | 0 | 0 | 0 | 100% |
| `news_quiz_questions` | `category` | `varchar(128)` | 5 | 0 | 0 | 0 | 100% |
| `news_quiz_questions` | `category_slug` | `varchar(64)` | 5 | 0 | 0 | 0 | 100% |
| `news_quiz_questions` | `question` | `text` | 5 | 0 | 0 | 0 | 100% |
| `news_quiz_questions` | `options` | `longtext` | 5 | 0 | 0 | 0 | 100% |
| `news_quiz_questions` | `explanation` | `text` | 5 | 0 | 0 | 0 | 100% |
| `news_quiz_questions` | `audience_votes` | `longtext` | 5 | 0 | 0 | 0 | 100% |
| `news_quiz_questions` | `key_term` | `varchar(128)` | 5 | 0 | 0 | 0 | 100% |
| `news_social_posts_log` | `title` | `varchar(500)` | 0 | 0 | 0 | 0 | 0% |
| `news_social_posts_log` | `slug` | `varchar(500)` | 0 | 0 | 0 | 0 | 0% |
| `news_social_posts_log` | `category` | `varchar(100)` | 0 | 0 | 0 | 0 | 0% |
| `news_social_posts_log` | `channels` | `longtext` | 0 | 0 | 0 | 0 | 0% |
| `news_social_posts_log` | `captions` | `longtext` | 0 | 0 | 0 | 0 | 0% |
| `news_social_posts_log` | `image_url` | `varchar(1000)` | 0 | 0 | 0 | 0 | 0% |
| `news_social_posts_log` | `results` | `longtext` | 0 | 0 | 0 | 0 | 0% |
| `news_sources` | `name` | `varchar(255)` | 185 | 0 | 0 | 0 | 100% |
| `news_sources` | `source_type` | `varchar(32)` | 185 | 0 | 0 | 0 | 100% |
| `news_sources` | `url` | `varchar(2048)` | 185 | 0 | 0 | 0 | 100% |
| `news_sources` | `rss_url` | `varchar(2048)` | 185 | 0 | 0 | 0 | 100% |
| `news_sources` | `api_url` | `varchar(2048)` | 185 | 185 | 0 | 0 | 0% |
| `news_sources` | `logo` | `varchar(2048)` | 185 | 185 | 0 | 0 | 0% |
| `news_sources` | `description` | `text` | 185 | 185 | 0 | 0 | 0% |
| `news_sources` | `category` | `varchar(128)` | 185 | 0 | 0 | 0 | 100% |
| `news_sources` | `country` | `varchar(8)` | 185 | 0 | 0 | 0 | 100% |
| `news_sources` | `language` | `varchar(8)` | 185 | 0 | 0 | 0 | 100% |
| `news_sources` | `last_error` | `text` | 185 | 179 | 0 | 0 | 3.2% |
| `pending_updates` | `field_name` | `varchar(80)` | 0 | 0 | 0 | 0 | 0% |
| `pending_updates` | `old_value` | `longtext` | 0 | 0 | 0 | 0 | 0% |
| `pending_updates` | `new_value` | `longtext` | 0 | 0 | 0 | 0 | 0% |
| `pending_updates` | `source_url` | `varchar(512)` | 0 | 0 | 0 | 0 | 0% |
| `pending_updates` | `reviewed_by` | `varchar(120)` | 0 | 0 | 0 | 0 | 0% |
| `post_events` | `session_id` | `varchar(128)` | 0 | 0 | 0 | 0 | 0% |
| `post_events` | `metadata` | `longtext` | 0 | 0 | 0 | 0 | 0% |
| `posts` | `slug` | `varchar(320)` | 9627 | 0 | 0 | 0 | 100% |
| `posts` | `title` | `varchar(512)` | 9627 | 0 | 0 | 0 | 100% |
| `posts` | `excerpt` | `text` | 9627 | 0 | 1 | 0 | 100% |
| `posts` | `key_takeaways` | `text` | 9627 | 8872 | 0 | 0 | 7.8% |
| `posts` | `body` | `longtext` | 9627 | 0 | 1379 | 0 | 85.7% |
| `posts` | `original_url` | `varchar(2048)` | 9627 | 0 | 0 | 0 | 100% |
| `posts` | `image_url` | `varchar(2048)` | 9627 | 0 | 0 | 0 | 100% |
| `posts` | `category` | `varchar(128)` | 9627 | 0 | 0 | 0 | 100% |
| `posts` | `source_feed` | `varchar(512)` | 9627 | 0 | 0 | 0 | 100% |
| `posts` | `tags` | `longtext` | 9627 | 9627 | 0 | 0 | 0% |
| `posts` | `rejection_reason` | `text` | 9627 | 9627 | 0 | 0 | 0% |
| `posts` | `approved_by` | `varchar(128)` | 9627 | 9627 | 0 | 0 | 0% |
| `posts` | `author` | `varchar(255)` | 9627 | 9471 | 0 | 0 | 1.6% |
| `posts` | `country_tags` | `varchar(500)` | 9627 | 6558 | 0 | 0 | 31.9% |
| `posts` | `country_tags_idx` | `varchar(500)` | 9627 | 6558 | 0 | 0 | 31.9% |
| `posts` | `guid` | `varchar(512)` | 9627 | 8991 | 0 | 0 | 6.6% |
| `relationship_events` | `category` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `relationship_events` | `title` | `varchar(240)` | 0 | 0 | 0 | 0 | 0% |
| `relationship_events` | `description` | `text` | 0 | 0 | 0 | 0 | 0% |
| `relationship_events` | `source_url` | `varchar(512)` | 0 | 0 | 0 | 0 | 0% |
| `relationship_events` | `created_by` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `security_events` | `region` | `varchar(100)` | 39 | 0 | 0 | 0 | 100% |
| `security_events` | `event_type` | `varchar(100)` | 39 | 0 | 0 | 0 | 100% |
| `security_events` | `actor1` | `varchar(200)` | 39 | 0 | 0 | 0 | 100% |
| `security_events` | `actor2` | `varchar(200)` | 39 | 0 | 0 | 0 | 100% |
| `security_events` | `description` | `text` | 39 | 0 | 0 | 0 | 100% |
| `security_events` | `source_url` | `varchar(500)` | 39 | 0 | 0 | 0 | 100% |
| `summits` | `name` | `varchar(300)` | 10 | 0 | 0 | 0 | 100% |
| `summits` | `location` | `varchar(200)` | 10 | 0 | 0 | 0 | 100% |
| `summits` | `participating_countries` | `varchar(500)` | 10 | 0 | 0 | 0 | 100% |
| `summits` | `description` | `text` | 10 | 0 | 0 | 0 | 100% |
| `summits` | `source_url` | `varchar(500)` | 10 | 0 | 0 | 0 | 100% |
| `sync_failures` | `worker_name` | `varchar(80)` | 0 | 0 | 0 | 0 | 0% |
| `sync_failures` | `step` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `sync_failures` | `error_message` | `text` | 0 | 0 | 0 | 0 | 0% |
| `sync_jobs` | `id` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `sync_jobs` | `pair` | `varchar(16)` | 0 | 0 | 0 | 0 | 0% |
| `sync_jobs` | `type` | `varchar(64)` | 0 | 0 | 0 | 0 | 0% |
| `sync_jobs` | `error_message` | `text` | 0 | 0 | 0 | 0 | 0% |
| `trends_topics` | `geo` | `varchar(8)` | 105 | 0 | 0 | 0 | 100% |
| `trends_topics` | `category_key` | `varchar(64)` | 105 | 0 | 0 | 0 | 100% |
| `trends_topics` | `query_text` | `varchar(512)` | 105 | 0 | 0 | 0 | 100% |
| `trends_topics` | `trend_label` | `varchar(32)` | 105 | 0 | 0 | 0 | 100% |
| `trends_topics` | `seed_keyword` | `varchar(128)` | 105 | 105 | 0 | 0 | 0% |
| `trends_topics` | `source` | `varchar(32)` | 105 | 0 | 0 | 0 | 100% |
| `trends_topics` | `timeframe` | `varchar(8)` | 105 | 0 | 0 | 0 | 100% |
| `trends_topics` | `why_context` | `text` | 105 | 0 | 0 | 0 | 100% |
| `trends_topics` | `traffic_note` | `varchar(64)` | 105 | 105 | 0 | 0 | 0% |

## 4. Schema Inconsistencies
- Missing index on FK-like column `audit_logs.actor_id`
- Missing FOREIGN KEY constraint on `audit_logs.actor_id`
- Missing FOREIGN KEY constraint on `audit_logs.entity_id`
- Missing FOREIGN KEY constraint on `data_quality_warnings.entity_id`
- Missing FOREIGN KEY constraint on `news_poll_votes.poll_id`
- Missing index on FK-like column `news_poll_votes.option_id`
- Missing FOREIGN KEY constraint on `news_poll_votes.option_id`
- Missing FOREIGN KEY constraint on `news_social_posts_log.article_id`
- Missing FOREIGN KEY constraint on `post_events.post_id`
- Missing index on FK-like column `post_events.user_id`
- Missing FOREIGN KEY constraint on `post_events.user_id`
- Missing index on FK-like column `post_events.session_id`
- Missing FOREIGN KEY constraint on `post_events.session_id`
- Missing FOREIGN KEY constraint on `post_metrics.post_id`
- Missing FOREIGN KEY constraint on `posts.source_id`