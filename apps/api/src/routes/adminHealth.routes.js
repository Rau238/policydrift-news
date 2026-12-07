import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();

async function safeQuery(sql, params = []) {
  try {
    const [rows] = await pool.query(sql, params);
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

router.get('/health', async (_req, res, next) => {
  try {
    const [
      countriesCountRows,
      profilesCompleteRows,
      relCountRows,
      relCompleteRows,
      summitsUpcomingRows,
      summitsTotalRows,
      sec7dRows,
      secTotalRows,
      newsTaggedRows,
      newsTotalRows,
      auditRows,
    ] = await Promise.all([
      safeQuery('SELECT COUNT(*) AS cnt, MAX(updated_at) AS last_sync FROM countries'),
      safeQuery(
        `SELECT COUNT(*) AS cnt FROM country_profiles
         WHERE head_of_state IS NOT NULL AND political_system IS NOT NULL AND historical_developments IS NOT NULL`
      ),
      safeQuery('SELECT COUNT(*) AS cnt, MAX(updated_at) AS last_sync FROM country_relationships'),
      safeQuery(
        `SELECT COUNT(*) AS cnt FROM country_relationships
         WHERE relationship_type IS NOT NULL AND status IS NOT NULL`
      ),
      safeQuery(
        `SELECT COUNT(*) AS cnt FROM summits WHERE status = 'upcoming' OR start_date >= CURDATE()`
      ),
      safeQuery('SELECT COUNT(*) AS cnt, MAX(updated_at) AS last_sync FROM summits'),
      safeQuery(
        'SELECT COUNT(*) AS cnt FROM security_events WHERE event_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)'
      ),
      safeQuery('SELECT COUNT(*) AS cnt, MAX(created_at) AS last_sync FROM security_events'),
      safeQuery(
        'SELECT COUNT(*) AS cnt FROM news WHERE country_tags IS NOT NULL AND JSON_LENGTH(country_tags) > 0'
      ),
      safeQuery('SELECT COUNT(*) AS cnt, MAX(created_at) AS last_sync FROM news'),
      safeQuery(
        'SELECT id, entity, action, actor, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 10'
      ),
    ]);

    const countriesTotal = Number(countriesCountRows[0]?.cnt || 0);
    const profilesComplete = Number(profilesCompleteRows[0]?.cnt || 0);
    const countriesPct =
      countriesTotal > 0 ? Math.min(100, Math.round((profilesComplete / countriesTotal) * 100)) : 0;

    const relTotal = Number(relCountRows[0]?.cnt || 0);
    const relComplete = Number(relCompleteRows[0]?.cnt || 0);
    const relPct = relTotal > 0 ? Math.min(100, Math.round((relComplete / relTotal) * 100)) : 0;

    const summitsUpcoming = Number(summitsUpcomingRows[0]?.cnt || 0);
    const summitsTotal = Number(summitsTotalRows[0]?.cnt || 0);
    const summitsPct = summitsTotal > 0 ? 100 : 0;

    const sec7d = Number(sec7dRows[0]?.cnt || 0);
    const secTotal = Number(secTotalRows[0]?.cnt || 0);
    const secPct = secTotal > 0 ? 100 : 0;

    const newsTagged = Number(newsTaggedRows[0]?.cnt || 0);
    const newsTotal = Number(newsTotalRows[0]?.cnt || 0);
    const newsPct = newsTotal > 0 ? Math.min(100, Math.round((newsTagged / newsTotal) * 100)) : 0;

    res.json({
      stats: {
        countries_tracked: countriesTotal,
        relationships: relTotal,
        upcoming_summits: summitsUpcoming,
        security_events_7d: sec7d,
      },
      modules: [
        {
          key: 'countries',
          name: 'Countries',
          total: countriesTotal,
          completeness: countriesPct,
          last_sync: countriesCountRows[0]?.last_sync || null,
          href: '/countries',
          settingsHref: '/settings',
        },
        {
          key: 'relationships',
          name: 'Relationships',
          total: relTotal,
          completeness: relPct,
          last_sync: relCountRows[0]?.last_sync || null,
          href: '/relationships',
          settingsHref: '/settings',
        },
        {
          key: 'summits',
          name: 'Summits',
          total: summitsTotal,
          completeness: summitsPct,
          last_sync: summitsTotalRows[0]?.last_sync || null,
          href: '/summits',
          settingsHref: '/settings',
        },
        {
          key: 'security',
          name: 'Security',
          total: secTotal,
          completeness: secPct,
          last_sync: secTotalRows[0]?.last_sync || null,
          href: '/security',
          settingsHref: '/settings',
        },
        {
          key: 'news_tagging',
          name: 'News Tagging',
          total: newsTotal,
          completeness: newsPct,
          last_sync: newsTotalRows[0]?.last_sync || null,
          href: '/news-links',
          settingsHref: '/settings',
        },
      ],
      recent_updates: auditRows,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
