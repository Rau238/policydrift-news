import { pool } from '../db/pool.js';

/**
 * Log a write to country_profiles into audit_logs.
 */
export async function logProfileAudit(countryCode, actor, fieldName, oldValue, newValue) {
  try {
    const serialize = (v) => {
      if (v === null || v === undefined) return null;
      return typeof v === 'string' ? v : JSON.stringify(v);
    };
    await pool.query(
      `INSERT INTO audit_logs (country_code, actor, field_name, old_value, new_value)
       VALUES (?, ?, ?, ?, ?)`,
      [
        String(countryCode || '').toUpperCase(),
        String(actor || 'system').slice(0, 120),
        String(fieldName || '').slice(0, 80),
        serialize(oldValue),
        serialize(newValue),
      ]
    );
  } catch (err) {
    console.error(`[audit_logs] Failed to log ${countryCode}/${fieldName}:`, err.message);
  }
}
