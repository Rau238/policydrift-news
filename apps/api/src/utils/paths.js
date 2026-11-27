import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedRoot = null;

/**
 * Resolve the monorepo root directory (cached across calls).
 */
export function findMonorepoRoot(startDir = __dirname) {
  if (cachedRoot && fs.existsSync(path.join(cachedRoot, 'turbo.json'))) {
    return cachedRoot;
  }
  let cur = path.resolve(startDir);
  for (let i = 0; i < 7; i++) {
    if (fs.existsSync(path.join(cur, 'turbo.json'))) {
      cachedRoot = cur;
      return cur;
    }
    cur = path.dirname(cur);
  }
  return path.resolve(__dirname, '../../../..');
}

/**
 * Resolve shared runtime storage directory under `<repoRoot>/storage/<bucket>[/<subpath>]`.
 * Honours explicit env overrides (`UPLOADS_DIR`, `SOCIAL_CARDS_DIR`).
 */
export function resolveStorageDir(bucket, ...subpaths) {
  const root = findMonorepoRoot();
  let base;
  if (bucket === 'uploads' && process.env.UPLOADS_DIR?.trim()) {
    base = path.resolve(root, process.env.UPLOADS_DIR.trim());
  } else if (bucket === 'social-cards' && process.env.SOCIAL_CARDS_DIR?.trim()) {
    base = path.resolve(root, process.env.SOCIAL_CARDS_DIR.trim());
  } else {
    base = path.join(root, 'storage', bucket);
  }
  return path.join(base, ...subpaths);
}

/**
 * Resolve working directory for Python sports scraper (`services/scraper`).
 */
export function resolveScraperCwd() {
  const root = findMonorepoRoot();
  const scraperDir = path.join(root, 'services', 'scraper');
  return fs.existsSync(path.join(scraperDir, 'cricbuzz_scraper')) ? scraperDir : root;
}
