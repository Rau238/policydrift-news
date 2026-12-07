import crypto from 'node:crypto';
import * as repo from './relationship.repository.js';
import {
  computeRelationshipCompleteness,
  computeRelationshipsCompletenessBatch,
} from '../completeness/completeness.service.js';
import { pool } from '../../db/pool.js';
import { ensureSyncJobsTable } from '../../workers/relationshipSync.worker.js';
import { FEATURED_RELATIONSHIPS } from '../../config/featuredRelationships.js';
import { canonical } from './canonical.js';

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function isNonEmptyJson(val) {
  if (val === null || val === undefined) return false;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return trimmed !== '' && trimmed !== '{}' && trimmed !== '[]' && trimmed !== 'null';
  }
  if (typeof val === 'object') {
    return Object.keys(val).length > 0;
  }
  return Boolean(val);
}

export function computeCompleteness(row) {
  let filled = 0;
  for (const field of repo.DIMENSION_FIELDS) {
    if (isNonEmptyJson(row?.[field])) filled += 1;
  }
  return Math.round((filled / repo.DIMENSION_FIELDS.length) * 100);
}

async function assertValidCountries(a, b) {
  const [existsA, existsB] = await Promise.all([repo.countryExists(a), repo.countryExists(b)]);
  if (!existsA) throw createHttpError(400, `Invalid country code: ${a}`);
  if (!existsB) throw createHttpError(400, `Invalid country code: ${b}`);
}

export async function listRelationships({
  country,
  status,
  q,
  region,
  page = 1,
  limit = 50,
  sort,
  order = 'desc',
}) {
  if (status && !repo.VALID_STATUSES.includes(status)) {
    throw createHttpError(400, `Invalid status: ${status}`);
  }
  const sortByCompleteness = sort === 'data_completeness';
  const sortOrder = String(order || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';

  const { rows, total } = await repo.findAll({
    country,
    status,
    q,
    region,
    page: sortByCompleteness ? 1 : page,
    limit: sortByCompleteness ? 1000 : limit,
  });

  const pairs = rows.map((r) => [r.country_a, r.country_b]);
  const compMap = await computeRelationshipsCompletenessBatch(pairs);

  let enriched = rows.map((row) => {
    const [A, B] = canonical(row.country_a, row.country_b);
    const comp = compMap.get(`${A}-${B}`);
    if (!comp) return row;
    return {
      ...row,
      data_completeness: comp.score,
      is_complete: comp.isComplete,
      completeness: {
        filledCount: comp.filledCount,
        total: comp.total,
        missing: comp.missing,
        byGroup: comp.byGroup,
      },
    };
  });

  if (sortByCompleteness) {
    enriched.sort((a, b) =>
      sortOrder === 'asc'
        ? (a.data_completeness ?? 0) - (b.data_completeness ?? 0)
        : (b.data_completeness ?? 0) - (a.data_completeness ?? 0)
    );
    const start = (page - 1) * limit;
    enriched = enriched.slice(start, start + limit);
  }

  return {
    items: enriched,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getFeaturedRelationships() {
  const results = await Promise.all(
    FEATURED_RELATIONSHIPS.map(async (item) => {
      const [a, b] = canonical(item.country_a, item.country_b);
      const rel = await repo.findPair(a, b);
      const events = await repo.findTimeline(a, b);
      return {
        pair: { a, b, label: item.label },
        status: rel?.status || 'unknown',
        summary: rel?.relationship_summary || null,
        trade: rel?.latest_metrics?.bilateral_trade_usd ?? null,
        latest_event: events[0] || null,
      };
    })
  );
  return results;
}

export async function getRelationship(a, b) {
  const rel = await repo.findPair(a, b);
  if (!rel) throw createHttpError(404, `Relationship not found for ${a}-${b}`);
  const completeness = await computeRelationshipCompleteness(a, b);
  return {
    ...rel,
    data_completeness: completeness.score,
    is_complete: completeness.isComplete,
    completeness,
  };
}

export async function getTimeline(a, b) {
  const rel = await repo.findPair(a, b);
  if (!rel) throw createHttpError(404, `Relationship not found for ${a}-${b}`);
  return repo.findTimeline(a, b);
}

export async function getComparison(a, b) {
  const [metrics, statsA, statsB] = await Promise.all([
    repo.findMetrics(a, b),
    repo.findCountryComparisonStats(a),
    repo.findCountryComparisonStats(b),
  ]);

  const diff = (x, y) => (x != null && y != null ? Number(x) - Number(y) : null);

  return {
    pair: { a, b },
    metrics,
    country_stats: {
      a: statsA,
      b: statsB,
    },
    deltas: {
      gdp_usd_diff: diff(statsA.gdp_usd, statsB.gdp_usd),
      military_usd_diff: diff(statsA.military_usd, statsB.military_usd),
      population_diff: diff(statsA.population, statsB.population),
    },
  };
}

export async function getNews(a, b, limit) {
  return repo.findNewsForPair(`${a}-${b}`, limit);
}

export async function getCountryRelationships(code, limit) {
  return repo.findByCountry(code.toUpperCase(), limit);
}

export async function createRelationship(a, b, body, actorId) {
  await assertValidCountries(a, b);

  if (body.status && !repo.VALID_STATUSES.includes(body.status)) {
    throw createHttpError(400, `Invalid status: ${body.status}`);
  }

  const existing = await repo.findPair(a, b);
  if (existing) {
    throw createHttpError(409, `Relationship already exists for ${a}-${b}`);
  }

  const completeness = computeCompleteness(body);
  const id = await repo.insertRelationship(a, b, { ...body, data_completeness: completeness }, actorId);

  await repo.writeAuditLog({
    actorId,
    action: 'create',
    entityId: `${a}-${b}`,
    diff: { id, country_a: a, country_b: b, ...body },
  });

  const updated = await repo.findPair(a, b);
  const fresh = await computeRelationshipCompleteness(a, b);
  const [A, B] = canonical(a, b);
  await pool.query(
    'UPDATE country_relationships SET data_completeness = ? WHERE country_a = ? AND country_b = ?',
    [fresh.score, A, B]
  );
  return {
    ...updated,
    data_completeness: fresh.score,
    is_complete: fresh.isComplete,
    completeness: fresh,
  };
}

export async function updateRelationship(a, b, body, actorId) {
  const existing = await repo.findPair(a, b);
  if (!existing) {
    throw createHttpError(404, `Relationship not found for ${a}-${b}`);
  }

  if (body.status && !repo.VALID_STATUSES.includes(body.status)) {
    throw createHttpError(400, `Invalid status: ${body.status}`);
  }

  const allowedFields = ['status', 'relationship_summary', ...repo.DIMENSION_FIELDS];
  const updates = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      updates[field] = body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(400, 'No valid fields provided for update');
  }

  await repo.updateRelationship(a, b, updates, actorId);
  const comp = await computeRelationshipCompleteness(a, b);
  await repo.updateRelationship(a, b, { data_completeness: comp.score }, actorId);

  await repo.writeAuditLog({
    actorId,
    action: 'update',
    entityId: `${a}-${b}`,
    diff: updates,
  });

  const updated = await repo.findPair(a, b);
  const fresh = await computeRelationshipCompleteness(a, b);
  const [A, B] = canonical(a, b);
  await pool.query(
    'UPDATE country_relationships SET data_completeness = ? WHERE country_a = ? AND country_b = ?',
    [fresh.score, A, B]
  );
  return {
    ...updated,
    data_completeness: fresh.score,
    is_complete: fresh.isComplete,
    completeness: fresh,
  };
}

export async function addEvent(a, b, body, actorId) {
  const existing = await repo.findPair(a, b);
  if (!existing) {
    throw createHttpError(404, `Relationship not found for ${a}-${b}`);
  }

  const category = body.category || 'other';
  if (!repo.VALID_EVENT_CATEGORIES.includes(category)) {
    throw createHttpError(400, `Invalid event category: ${category}`);
  }
  if (!body.title || !body.year) {
    throw createHttpError(400, 'Event title and year are required');
  }

  const eventId = await repo.insertEvent(a, b, { ...body, category }, actorId);

  await repo.writeAuditLog({
    actorId,
    action: 'create_event',
    entityId: `${a}-${b}`,
    diff: { event_id: eventId, ...body, category },
  });

  return { id: eventId, country_a: a, country_b: b, ...body, category };
}

export async function removeEvent(a, b, eventId, actorId) {
  const deleted = await repo.deleteEvent(a, b, eventId);
  if (!deleted) {
    throw createHttpError(404, `Event ${eventId} not found for ${a}-${b}`);
  }

  await repo.writeAuditLog({
    actorId,
    action: 'delete_event',
    entityId: `${a}-${b}`,
    diff: { event_id: eventId },
  });

  return { deleted: true, id: Number(eventId) };
}

export async function enqueueResync(a, b, actorId) {
  await ensureSyncJobsTable();
  const jobId = crypto.randomUUID();
  const pair = `${a}-${b}`;

  await pool.query(
    `INSERT INTO sync_jobs (id, pair, type, status) VALUES (?, ?, 'relationship_resync', 'pending')`,
    [jobId, pair]
  );

  await repo.writeAuditLog({
    actorId,
    action: 'resync',
    entityId: pair,
    diff: { job_id: jobId },
  });

  return { job_id: jobId, pair, queued: true };
}
