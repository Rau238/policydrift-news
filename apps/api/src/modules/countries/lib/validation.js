const { getSectionMeta } = require('./sections');

function validateEntry(payload) {
  const fields = {};
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, fields: { _root: 'Payload must be an object' } };
  }

  if (!payload.country_code || typeof payload.country_code !== 'string') {
    fields.country_code = 'country_code is required';
  }
  if (!payload.section_key || !getSectionMeta(payload.section_key)) {
    fields.section_key = 'Valid section_key is required';
  }

  const data = payload.payload && typeof payload.payload === 'object' ? payload.payload : payload;
  if (!data.headline || String(data.headline).trim().length === 0) {
    fields.headline = 'headline is required';
  }
  if (!data.body || String(data.body).trim().length < 200) {
    fields.body = 'body must be at least 200 characters';
  }

  return { ok: Object.keys(fields).length === 0, fields };
}

module.exports = { validateEntry };
