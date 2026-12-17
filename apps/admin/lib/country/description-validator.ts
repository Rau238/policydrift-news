import { STANDARD_DESCRIPTION_FIELDS } from './description-schema';

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

function isNonEmpty(val: unknown): boolean {
  if (val === undefined || val === null) return false;
  if (typeof val === 'string') return val.trim().length > 0;
  return true;
}

function isValidDateStr(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  return /^\d{4}-\d{2}-\d{2}/.test(val.trim());
}

function isValidUrl(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  try {
    const u = new URL(val);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateDescription(
  payload: Record<string, unknown> | null | undefined,
  sectionFields: Record<string, any> = {}
): ValidationResult {
  const errors: string[] = [];
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, errors: ['payload must be a non-null object'] };
  }

  const mergedFields: Record<string, any> = {
    ...STANDARD_DESCRIPTION_FIELDS,
    ...sectionFields,
  };

  // Reject unknown top-level keys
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
      if (!isValidDateStr(val)) {
        errors.push(`${key} must be a valid YYYY-MM-DD date`);
      }
    } else if (spec.type === 'boolean') {
      if (typeof val !== 'boolean') {
        errors.push(`${key} must be a boolean`);
      }
    } else if (spec.type === 'enum' || spec.type === 'select') {
      if (Array.isArray(spec.options) && !spec.options.includes(String(val))) {
        errors.push(`${key} must be one of: ${spec.options.join(', ')}`);
      }
    } else if (spec.type === 'object') {
      if (typeof val !== 'object' || val === null || Array.isArray(val)) {
        errors.push(`${key} must be an object`);
      } else if (spec.shape) {
        const obj = val as Record<string, unknown>;
        for (const [subKey, subRule] of Object.entries(spec.shape)) {
          const subVal = obj[subKey];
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
          const rec = item as Record<string, unknown>;
          for (const [ik, itype] of Object.entries(spec.item as Record<string, string>)) {
            const iv = rec[ik];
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
