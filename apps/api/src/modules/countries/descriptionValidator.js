export const STANDARD_DESCRIPTION_FIELDS = {
  headline:             { type: 'string', required: true,  maxLength: 120 },
  summary:              { type: 'text',   required: true,  maxLength: 500 },
  body:                 { type: 'text',   required: true,  minLength: 200 },
  why_it_matters:       { type: 'text',   required: true,  minLength: 200 },
  impact:               { type: 'text',   required: false, minLength: 100 },
  trend:                { type: 'object', required: true,
                          shape: { direction: ['improving', 'stable', 'deteriorating'], since: 'date' } },
  outlook:              { type: 'text',   required: true,  minLength: 200 },
  caveats:              { type: 'text',   required: false },
  methodology:          { type: 'text',   required: false },
  key_numbers:          { type: 'list',   required: true, minItems: 1,
                          item: { label: 'string', value: 'number', unit: 'string', year: 'number' } },
  as_of:                { type: 'date',   required: true },
  confidence_rationale: { type: 'text',   required: true, minLength: 80 },
  source_type:          { type: 'enum',   options: ['official', 'ngo', 'media', 'leaked', 'academic'], required: true },
  language_original:    { type: 'string', required: false },
  translated:           { type: 'boolean', default: false },
  source_published_at:  { type: 'date',   required: true },
  corroborating_sources:{ type: 'list',   item: 'url' },
  contradicting_sources:{ type: 'list',   item: { url: 'url', claim: 'text' } },
  actors:               { type: 'list',   item: { type: 'enum', name: 'string' },
                          enumTypes: ['state', 'non-state', 'individual', 'organization'] },
  stakeholder_positions:{ type: 'list',   item: { actor: 'string', stance: 'string' } },
  geographic_scope:     { type: 'enum',   options: ['national', 'sub-national', 'regional', 'global'], required: true },
  legal_basis:          { type: 'text',   required: false },
  related_events:       { type: 'list',   item: { entry_id: 'number', relation: 'enum' },
                          relationOptions: ['caused', 'escalated', 'followed', 'countered', 'related'] },
  cross_links:          { type: 'list',   item: { section: 'string', entry_id: 'number' } },
  media:                { type: 'list',   item: { type: 'enum', url: 'url' },
                          enumTypes: ['image', 'chart', 'map', 'document'] },
  analyst:              { type: 'string', required: true },
  classification:       { type: 'enum',   options: ['public', 'internal', 'restricted'], default: 'public' },
  verification_history: { type: 'list',   item: { date: 'date', from: 'string', to: 'string', by: 'string' } },
  severity_rationale:   { type: 'text',   required: false, minLength: 100 },
};

function isNonEmpty(val) {
  if (val === undefined || val === null) return false;
  if (typeof val === 'string') return val.trim().length > 0;
  return true;
}

function isValidDateStr(val) {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val.trim());
}

function isValidUrl(val) {
  if (typeof val !== 'string') return false;
  try {
    const u = new URL(val);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateDescription(payload, sectionFields = {}) {
  const errors = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, errors: ['payload must be a non-null object'] };
  }

  const mergedFields = { ...STANDARD_DESCRIPTION_FIELDS, ...sectionFields };

  for (const key of Object.keys(payload)) {
    if (!(key in mergedFields)) {
      errors.push(`Unknown field: "${key}"`);
    }
  }

  for (const [key, spec] of Object.entries(mergedFields)) {
    const val = payload[key];
    const present = isNonEmpty(val);

    if (spec.required && !present) {
      errors.push(`${key} is required`);
      continue;
    }
    if (!present) continue;

    if (spec.type === 'string' || spec.type === 'text' || spec.type === 'textarea') {
      if (typeof val !== 'string') {
        errors.push(`${key} must be a string`);
        continue;
      }
      const len = val.trim().length;
      if (typeof spec.minLength === 'number' && len < spec.minLength) {
        errors.push(`${key} must be at least ${spec.minLength} characters (got ${len})`);
      }
      if (typeof spec.maxLength === 'number' && len > spec.maxLength) {
        errors.push(`${key} must be at most ${spec.maxLength} characters (got ${len})`);
      }
    } else if (spec.type === 'date') {
      if (!isValidDateStr(val)) errors.push(`${key} must be a valid YYYY-MM-DD date`);
    } else if (spec.type === 'boolean') {
      if (typeof val !== 'boolean') errors.push(`${key} must be a boolean`);
    } else if (spec.type === 'enum' || spec.type === 'select') {
      if (Array.isArray(spec.options) && !spec.options.includes(String(val))) {
        errors.push(`${key} must be one of: ${spec.options.join(', ')}`);
      }
    } else if (spec.type === 'object') {
      if (typeof val !== 'object' || val === null || Array.isArray(val)) {
        errors.push(`${key} must be an object`);
      } else if (spec.shape) {
        for (const [subKey, subRule] of Object.entries(spec.shape)) {
          const subVal = val[subKey];
          if (Array.isArray(subRule)) {
            if (!subRule.includes(String(subVal))) {
              errors.push(`${key}.${subKey} must be one of: ${subRule.join(', ')}`);
            }
          } else if (subRule === 'date' && !isValidDateStr(subVal)) {
            errors.push(`${key}.${subKey} must be a valid YYYY-MM-DD date`);
          }
        }
      }
    } else if (spec.type === 'list') {
      if (!Array.isArray(val)) {
        errors.push(`${key} must be an array`);
        continue;
      }
      if (typeof spec.minItems === 'number' && val.length < spec.minItems) {
        errors.push(`${key} must have at least ${spec.minItems} item(s)`);
      }
      if (spec.item === 'url') {
        val.forEach((item, idx) => {
          if (!isValidUrl(item)) errors.push(`${key}[${idx}] must be a valid http/https URL`);
        });
      } else if (spec.item && typeof spec.item === 'object') {
        val.forEach((item, idx) => {
          if (!item || typeof item !== 'object' || Array.isArray(item)) {
            errors.push(`${key}[${idx}] must be an object`);
            return;
          }
          for (const [ik, itype] of Object.entries(spec.item)) {
            const iv = item[ik];
            if (iv === undefined || iv === null || iv === '') {
              errors.push(`${key}[${idx}].${ik} is required`);
            } else if (itype === 'number' && (typeof iv !== 'number' || Number.isNaN(iv))) {
              errors.push(`${key}[${idx}].${ik} must be a number`);
            } else if (itype === 'url' && !isValidUrl(iv)) {
              errors.push(`${key}[${idx}].${ik} must be a valid URL`);
            } else if (itype === 'date' && !isValidDateStr(iv)) {
              errors.push(`${key}[${idx}].${ik} must be a valid date`);
            } else if (itype === 'enum') {
              const allowed = spec.enumTypes || spec.relationOptions;
              if (Array.isArray(allowed) && !allowed.includes(String(iv))) {
                errors.push(`${key}[${idx}].${ik} must be one of: ${allowed.join(', ')}`);
              }
            }
          }
        });
      }
    }
  }

  return { ok: errors.length === 0, errors };
}
