#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { pool } from '../apps/api/src/db/pool.js';

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const fileArg = args.find((a) => !a.startsWith('--'));
  if (!fileArg) {
    console.error('Usage: node scripts/run-seed.js <seed-file> [--force]');
    process.exit(1);
  }

  const resolved = path.resolve(process.cwd(), fileArg);
  if (!fs.existsSync(resolved)) {
    console.error(`Seed file not found: ${resolved}`);
    process.exit(1);
  }
  const seedFilename = path.basename(resolved);

  if (!force) {
    const [recent] = await pool.query(
      `SELECT COUNT(*) AS cnt FROM country_section_entries
       WHERE seed_file = ? AND created_at >= (NOW() - INTERVAL 24 HOUR)`,
      [seedFilename]
    );
    if (Number(recent?.[0]?.cnt || 0) > 0) {
      console.error(
        `Refusing to run: seed_file "${seedFilename}" already ran in the last 24h. Pass --force to override.`
      );
      process.exit(1);
    }
  }

  const conn = await pool.getConnection();
  const summary = { inserted: 0, skipped: 0, updated: 0, errored: 0 };

  try {
    await conn.beginTransaction();

    if (resolved.endsWith('.sql')) {
      const sql = fs.readFileSync(resolved, 'utf8');
      const statements = sql
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
      for (const stmt of statements) {
        try {
          const [res] = await conn.query(stmt);
          if (res && typeof res.affectedRows === 'number') {
            summary.inserted += res.affectedRows;
          }
        } catch (err) {
          summary.errored++;
          throw err;
        }
      }
    } else {
      const mod = await import(pathToFileURL(resolved).href);
      if (typeof mod.run !== 'function') {
        throw new Error(`Seed module ${seedFilename} must export async function run(conn)`);
      }
      const res = await mod.run(conn, seedFilename);
      if (res && typeof res === 'object') {
        summary.inserted += Number(res.inserted || 0);
        summary.skipped += Number(res.skipped || 0);
        summary.updated += Number(res.updated || 0);
        summary.errored += Number(res.errored || 0);
      }
    }

    await conn.commit();
    console.log(
      `[run-seed] ${seedFilename}: inserted=${summary.inserted}, skipped=${summary.skipped}, updated=${summary.updated}, errored=${summary.errored}`
    );
  } catch (err) {
    await conn.rollback();
    console.error(`[run-seed] ${seedFilename} failed:`, err.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

main();
