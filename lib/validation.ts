import type { ConfidenceLevel, KeyNumberItem } from './sort';

export interface CountryDataInput {
  headline?: string;
  summary?: string | null;
  body?: string;
  why_it_matters?: string;
  outlook?: string;
  key_numbers?: KeyNumberItem[] | null;
  source_name?: string;
  source_url?: string;
  as_of?: string;
  confidence?: ConfidenceLevel | string;
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

export function validateCountryData(input: CountryDataInput): ValidationResult {
  const errors: string[] = [];

  const headline = String(input.headline || '').trim();
  if (!headline) {
    errors.push('headline is required');
  } else if (headline.length > 120) {
    errors.push('headline must be at most 120 characters');
  }

  for (const field of ['body', 'why_it_matters', 'outlook'] as const) {
    const val = String(input[field] || '').trim();
    if (val.length < 200) {
      errors.push(`${field} must be at least 200 characters (got ${val.length})`);
    }
  }

  const keyNumbers = Array.isArray(input.key_numbers) ? input.key_numbers : [];
  if (keyNumbers.length < 1) {
    errors.push('key_numbers must contain at least 1 item');
  } else {
    keyNumbers.forEach((item, idx) => {
      if (
        !item ||
        !String(item.label || '').trim() ||
        item.value === undefined ||
        item.value === null ||
        String(item.value).trim() === '' ||
        !String(item.unit || '').trim() ||
        item.year === undefined ||
        item.year === null ||
        String(item.year).trim() === ''
      ) {
        errors.push(`key_numbers[${idx}] must include label, value, unit, and year`);
      }
    });
  }

  if (!String(input.source_name || '').trim()) {
    errors.push('source_name is required');
  }
  if (!String(input.source_url || '').trim()) {
    errors.push('source_url is required');
  }

  const asOfStr = String(input.as_of || '').trim();
  if (!asOfStr) {
    errors.push('as_of is required');
  } else {
    const asOfDate = new Date(asOfStr);
    if (Number.isNaN(asOfDate.getTime())) {
      errors.push('as_of must be a valid date');
    } else if (asOfDate.getTime() > Date.now()) {
      errors.push('as_of cannot be in the future');
    }
  }

  const conf = String(input.confidence || '').toLowerCase();
  if (!['verified', 'reported', 'estimated'].includes(conf)) {
    errors.push('confidence must be verified, reported, or estimated');
  }

  return { ok: errors.length === 0, errors };
}

export function validateForPublish(input: CountryDataInput): ValidationResult {
  return validateCountryData(input);
}
