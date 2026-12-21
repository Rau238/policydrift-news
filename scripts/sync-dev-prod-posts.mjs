import mysql from 'mysql2/promise';

const DEV_DB = process.env.DEV_DB || 'policydrift_news_dev';
const PROD_DB = process.env.PROD_DB || 'policydrift_news';
const BATCH_SIZE = Number(process.env.SYNC_BATCH_SIZE) || 2000;
const DRY_RUN = process.argv.includes('--dry-run');
const BOTH_WAYS = process.argv.includes('--both');

async function getNonIdColumns(conn, db, table) {
  const [cols] = await conn.query(`SHOW COLUMNS FROM \`${db}\`.\`${table}\``);
  return cols.map((c) => c.Field).filter((f) => f !== 'id');
}

async function syncPostsDirection(conn, sourceDb, targetDb, cols) {
  const colList = cols.map((c) => `\`${c}\``).join(', ');
  const selectList = cols.map((c) => `s.\`${c}\``).join(', ');

  const [[{ missing }]] = await conn.query(
    `SELECT COUNT(*) AS missing
     FROM \`${sourceDb}\`.posts s
     LEFT JOIN \`${targetDb}\`.posts t_slug ON s.slug = t_slug.slug
     LEFT JOIN \`${targetDb}\`.posts t_hash ON s.url_hash = t_hash.url_hash
     WHERE t_slug.id IS NULL AND t_hash.id IS NULL`,
  );

  console.log(`[sync] ${sourceDb}.posts -> ${targetDb}.posts | missing (by slug & url_hash): ${missing}`);
  if (DRY_RUN || missing === 0) return { missing, inserted: 0 };

  let lastId = 0;
  let inserted = 0;

  while (true) {
    const [rows] = await conn.query(
      `SELECT s.id
       FROM \`${sourceDb}\`.posts s
       WHERE s.id > ?
       ORDER BY s.id ASC
       LIMIT ?`,
      [lastId, BATCH_SIZE],
    );

    if (rows.length === 0) break;
    const maxId = rows[rows.length - 1].id;

    const [res] = await conn.query(
      `INSERT IGNORE INTO \`${targetDb}\`.posts (${colList})
       SELECT ${selectList}
       FROM \`${sourceDb}\`.posts s
       WHERE s.id > ? AND s.id <= ?`,
      [lastId, maxId],
    );

    inserted += res.affectedRows || 0;
    lastId = maxId;

    if (inserted > 0 && inserted % 10000 < BATCH_SIZE) {
      console.log(`[sync] ${sourceDb} -> ${targetDb}: progress inserted=${inserted} (lastId=${lastId})`);
    }
  }

  console.log(`[sync] ${sourceDb}.posts -> ${targetDb}.posts DONE | inserted=${inserted}`);
  return { missing, inserted };
}

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'root',
  });

  try {
    const cols = await getNonIdColumns(conn, PROD_DB, 'posts');
    await syncPostsDirection(conn, DEV_DB, PROD_DB, cols);
    if (BOTH_WAYS) {
      await syncPostsDirection(conn, PROD_DB, DEV_DB, cols);
    }

    const [[{ devCnt }]] = await conn.query(`SELECT COUNT(*) AS devCnt FROM \`${DEV_DB}\`.posts`);
    const [[{ prodCnt }]] = await conn.query(`SELECT COUNT(*) AS prodCnt FROM \`${PROD_DB}\`.posts`);
    console.log(`[sync] Final counts | ${DEV_DB}.posts=${devCnt} | ${PROD_DB}.posts=${prodCnt}`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('[sync] Failed:', err.message);
  process.exit(1);
});
