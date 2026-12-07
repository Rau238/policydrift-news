import { canonical } from './canonical.js';
import * as service from './relationship.service.js';

function sendSuccess(res, data, meta = null, status = 200) {
  return res.status(status).json({ data, error: null, meta });
}

function sendError(res, err) {
  const status = err?.status || 500;
  return res.status(status).json({
    data: null,
    error: err?.message || 'Internal server error',
    meta: null,
  });
}

export async function listRelationships(req, res) {
  try {
    const country = String(req.query.country || '').trim();
    const status = String(req.query.status || '').trim();
    const q = String(req.query.q || '').trim();
    const region = String(req.query.region || '').trim();
    const page = Math.max(parseInt(req.query.page || '1', 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10) || 20, 1), 100);
    const result = await service.listRelationships({ country, status, q, region, page, limit });
    return sendSuccess(res, result.items, result.meta);
  } catch (err) {
    return sendError(res, err);
  }
}

export async function getFeatured(req, res) {
  try {
    const data = await service.getFeaturedRelationships();
    return sendSuccess(res, data, { count: data.length });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function getRelationship(req, res) {
  try {
    const [a, b] = canonical(req.params.a, req.params.b);
    const data = await service.getRelationship(a, b);
    return sendSuccess(res, data);
  } catch (err) {
    return sendError(res, err);
  }
}

export async function getTimeline(req, res) {
  try {
    const [a, b] = canonical(req.params.a, req.params.b);
    const data = await service.getTimeline(a, b);
    return sendSuccess(res, data, { pair: `${a}-${b}`, count: data.length });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function getComparison(req, res) {
  try {
    const [a, b] = canonical(req.params.a, req.params.b);
    const data = await service.getComparison(a, b);
    return sendSuccess(res, data);
  } catch (err) {
    return sendError(res, err);
  }
}

export async function getNews(req, res) {
  try {
    const [a, b] = canonical(req.params.a, req.params.b);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10) || 10, 1), 50);
    const data = await service.getNews(a, b, limit);
    return sendSuccess(res, data, { pair: `${a}-${b}`, count: data.length });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function getCountryRelationships(req, res) {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code) throw Object.assign(new Error('Country code required'), { status: 400 });
    const limit = Math.min(Math.max(parseInt(req.query.limit || '6', 10) || 6, 1), 50);
    const data = await service.getCountryRelationships(code, limit);
    return sendSuccess(res, data, { code, count: data.length });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function createRelationship(req, res) {
  try {
    const [a, b] = canonical(req.body?.country_a, req.body?.country_b);
    const actorId = req.user?.id || null;
    const data = await service.createRelationship(a, b, req.body || {}, actorId);
    return sendSuccess(res, data, null, 201);
  } catch (err) {
    return sendError(res, err);
  }
}

export async function updateRelationship(req, res) {
  try {
    const [a, b] = canonical(req.params.a, req.params.b);
    const actorId = req.user?.id || null;
    const data = await service.updateRelationship(a, b, req.body || {}, actorId);
    return sendSuccess(res, data);
  } catch (err) {
    return sendError(res, err);
  }
}

export async function addEvent(req, res) {
  try {
    const [a, b] = canonical(req.params.a, req.params.b);
    const actorId = req.user?.id || null;
    const data = await service.addEvent(a, b, req.body || {}, actorId);
    return sendSuccess(res, data, null, 201);
  } catch (err) {
    return sendError(res, err);
  }
}

export async function removeEvent(req, res) {
  try {
    const [a, b] = canonical(req.params.a, req.params.b);
    const actorId = req.user?.id || null;
    const data = await service.removeEvent(a, b, req.params.id, actorId);
    return sendSuccess(res, data);
  } catch (err) {
    return sendError(res, err);
  }
}

export async function resyncRelationship(req, res) {
  try {
    const [a, b] = canonical(req.params.a, req.params.b);
    const actorId = req.user?.id || null;
    const data = await service.enqueueResync(a, b, actorId);
    return sendSuccess(res, data, null, 202);
  } catch (err) {
    return sendError(res, err);
  }
}
