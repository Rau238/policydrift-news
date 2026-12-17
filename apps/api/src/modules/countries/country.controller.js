import * as service from './country.service.js';
import { pool } from '../../db/pool.js';

export async function list(req, res, next) {
  try {
    const result = await service.listCountries(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const country = await service.getCountry(req.params.code);
    if (!country.is_active && req.query.include_inactive !== 'true') {
      return res.status(404).json({ error: 'Country not found' });
    }
    res.json(country);
  } catch (err) {
    next(err);
  }
}

export async function getNews(req, res, next) {
  try {
    const country = await service.getCountry(req.params.code);
    if (!country.is_active && req.query.include_inactive !== 'true') {
      return res.status(404).json({ error: 'Country not found' });
    }
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const searchTerm = `%${country.name_en || country.code}%`;
    let rows = [];
    try {
      const [result] = await pool.query(
        `SELECT id, title, slug, summary, source_name AS source, published_at
         FROM posts
         WHERE status = 'published' AND (title LIKE ? OR summary LIKE ?)
         ORDER BY published_at DESC
         LIMIT ?`,
        [searchTerm, searchTerm, limit]
      );
      rows = result;
    } catch {
      rows = [];
    }
    res.json({ code: country.code, items: rows, news: rows, total: rows.length });
  } catch (err) {
    next(err);
  }
}

export async function getSummary(req, res, next) {
  try {
    const country = await service.getCountry(req.params.code);
    if (!country.is_active && req.query.include_inactive !== 'true') {
      return res.status(404).json({ error: 'Country not found' });
    }
    const { data_completeness, is_complete, completeness, ...rest } = country;
    const upper = String(req.params.code || '').toUpperCase();
    let sections = {};
    try {
      const [rows] = await pool.query(
        `SELECT id, section_key, payload, status, confidence, last_verified, source_name, source_url, created_at, updated_at
         FROM country_section_entries
         WHERE country_code = ? AND status != 'archived'
         ORDER BY section_key ASC, updated_at DESC, id DESC`,
        [upper]
      );
      for (const row of rows) {
        let parsedPayload = row.payload;
        if (typeof parsedPayload === 'string') {
          try {
            parsedPayload = JSON.parse(parsedPayload);
          } catch {
            // keep raw string if not valid JSON
          }
        }
        const entry = {
          ...row,
          payload: parsedPayload,
        };
        if (!sections[row.section_key]) sections[row.section_key] = [];
        sections[row.section_key].push(entry);
      }
    } catch {
      sections = {};
    }
    res.json({ ...rest, sections });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const country = await service.createCountry(req.body);
    res.status(201).json(country);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const country = await service.updateCountry(req.params.code, req.body);
    res.json(country);
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = await service.deleteCountry(req.params.code);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const body = req.body || {};
    const limits = [
      ['capital', 120],
      ['head_of_state', 200],
      ['head_of_government', 200],
    ];
    for (const [field, max] of limits) {
      if (typeof body[field] === 'string' && body[field].length > max) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'validation_error',
            message: `${field} must be at most ${max} characters (received ${body[field].length})`,
          },
        });
      }
    }
    const rawUserId = req.user?.id;
    const userId = rawUserId !== undefined && rawUserId !== null && Number.isFinite(Number(rawUserId))
      ? Number(rawUserId)
      : null;
    const country = await service.updateProfile(req.params.code, body, userId);
    res.json(country);
  } catch (err) {
    next(err);
  }
}

export async function addOrganization(req, res, next) {
  try {
    const org = await service.addOrganization(req.params.code, req.body);
    res.status(201).json(org);
  } catch (err) {
    next(err);
  }
}

export async function removeOrganization(req, res, next) {
  try {
    const result = await service.removeOrganization(req.params.code, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function addEvent(req, res, next) {
  try {
    const ev = await service.addEvent(req.params.code, req.body);
    res.status(201).json(ev);
  } catch (err) {
    next(err);
  }
}

export async function removeEvent(req, res, next) {
  try {
    const result = await service.removeEvent(req.params.code, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function importCsv(req, res, next) {
  try {
    let csvText = '';
    if (typeof req.body === 'string') {
      csvText = req.body;
    } else if (req.body?.csv) {
      csvText = req.body.csv;
    } else if (req.csvText) {
      csvText = req.csvText;
    }
    const result = await service.importCsv(csvText);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

import * as countryRepo from './country.repository.js';

export async function bulkStatus(req, res, next) {
  try {
    const { codes, is_active } = req.body || {};
    if (!Array.isArray(codes) || codes.length === 0) {
      return res.status(400).json({ error: 'codes array is required' });
    }
    if (typeof is_active !== 'boolean' && is_active !== 0 && is_active !== 1) {
      return res.status(400).json({ error: 'is_active boolean is required' });
    }
    const result = await countryRepo.bulkUpdateStatus(codes, Boolean(is_active));
    res.json({ ok: true, is_active: Boolean(is_active), ...result });
  } catch (err) {
    next(err);
  }
}
