import * as repo from './summits.repository.js';

export async function getSummits(req, res, next) {
  try {
    const {
      country = '',
      status = 'upcoming',
      from_date = '',
      limit = '5',
      summit_type = '',
    } = req.query;

    const items = await repo.listSummits({
      country: country ? String(country).trim() : undefined,
      status: status ? String(status).trim() : undefined,
      from_date: from_date ? String(from_date).trim() : undefined,
      limit: Number(limit) || 5,
      summit_type: summit_type ? String(summit_type).trim() : undefined,
    });

    res.json({ items, total: items.length });
  } catch (err) {
    next(err);
  }
}

export async function getAllSummits(req, res, next) {
  try {
    const {
      upcoming = '',
      summit_type = '',
      status = '',
      country = '',
    } = req.query;

    const items = await repo.listAllSummits({
      upcoming: upcoming === 'true' || upcoming === '1',
      summit_type: summit_type ? String(summit_type).trim() : undefined,
      status: status ? String(status).trim() : undefined,
      country: country ? String(country).trim() : undefined,
    });

    res.json({ items, total: items.length });
  } catch (err) {
    next(err);
  }
}

export async function createSummit(req, res, next) {
  try {
    const body = req.body || {};
    if (!body.name || !String(body.name).trim()) {
      return res.status(400).json({ error: 'name is required' });
    }
    if (!body.start_date || !String(body.start_date).trim()) {
      return res.status(400).json({ error: 'start_date is required (YYYY-MM-DD)' });
    }
    if (body.summit_type && !repo.SUMMIT_TYPES.includes(body.summit_type)) {
      return res.status(400).json({ error: `Invalid summit_type. Allowed: ${repo.SUMMIT_TYPES.join(', ')}` });
    }
    if (body.status && !repo.SUMMIT_STATUSES.includes(body.status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${repo.SUMMIT_STATUSES.join(', ')}` });
    }

    const participating = Array.isArray(body.participating_countries)
      ? body.participating_countries.map((c) => String(c).trim().toUpperCase()).filter(Boolean).join(',')
      : body.participating_countries;

    const created = await repo.createSummit({
      ...body,
      name: String(body.name).trim(),
      participating_countries: participating,
    });

    res.status(201).json({ item: created });
  } catch (err) {
    next(err);
  }
}

export async function updateSummit(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid summit id' });
    }

    const body = req.body || {};
    if (body.summit_type && !repo.SUMMIT_TYPES.includes(body.summit_type)) {
      return res.status(400).json({ error: `Invalid summit_type. Allowed: ${repo.SUMMIT_TYPES.join(', ')}` });
    }
    if (body.status && !repo.SUMMIT_STATUSES.includes(body.status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${repo.SUMMIT_STATUSES.join(', ')}` });
    }

    const participating = Array.isArray(body.participating_countries)
      ? body.participating_countries.map((c) => String(c).trim().toUpperCase()).filter(Boolean).join(',')
      : body.participating_countries;

    const updated = await repo.updateSummit(id, {
      ...body,
      ...(participating !== undefined ? { participating_countries: participating } : {}),
    });

    if (!updated) {
      return res.status(404).json({ error: 'Summit not found' });
    }

    res.json({ item: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteSummit(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid summit id' });
    }

    const ok = await repo.deleteSummit(id);
    if (!ok) {
      return res.status(404).json({ error: 'Summit not found' });
    }

    res.json({ ok: true, id });
  } catch (err) {
    next(err);
  }
}
