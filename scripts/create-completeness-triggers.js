import { pool } from '../apps/api/src/db/pool.js';

const TRIGGERS = [
  {
    name: 'trg_country_completeness_guard',
    table: 'country_profiles',
    event: 'BEFORE UPDATE',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.overview IS NULL OR TRIM(NEW.overview) = '' OR
        NEW.head_of_state IS NULL OR TRIM(NEW.head_of_state) = '' OR
        NEW.economy_gdp IS NULL OR NEW.economy_gdp IN ('{}','[]','') OR
        NEW.international_relations IS NULL OR TRIM(NEW.international_relations) = ''
      )
    `,
  },
  {
    name: 'trg_country_completeness_guard_ins',
    table: 'country_profiles',
    event: 'BEFORE INSERT',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.overview IS NULL OR TRIM(NEW.overview) = '' OR
        NEW.head_of_state IS NULL OR TRIM(NEW.head_of_state) = '' OR
        NEW.economy_gdp IS NULL OR NEW.economy_gdp IN ('{}','[]','') OR
        NEW.international_relations IS NULL OR TRIM(NEW.international_relations) = ''
      )
    `,
  },
  {
    name: 'trg_relationship_completeness_guard',
    table: 'country_relationships',
    event: 'BEFORE UPDATE',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.status IS NULL OR TRIM(NEW.status) = '' OR
        NEW.relationship_summary IS NULL OR TRIM(NEW.relationship_summary) = '' OR
        NEW.trade_relations IS NULL OR NEW.trade_relations IN ('{}','[]','') OR
        NEW.political_tensions IS NULL OR NEW.political_tensions IN ('{}','[]','') OR
        NEW.treaties IS NULL OR NEW.treaties IN ('{}','[]','')
      )
    `,
  },
  {
    name: 'trg_relationship_completeness_guard_ins',
    table: 'country_relationships',
    event: 'BEFORE INSERT',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.status IS NULL OR TRIM(NEW.status) = '' OR
        NEW.relationship_summary IS NULL OR TRIM(NEW.relationship_summary) = '' OR
        NEW.trade_relations IS NULL OR NEW.trade_relations IN ('{}','[]','') OR
        NEW.political_tensions IS NULL OR NEW.political_tensions IN ('{}','[]','') OR
        NEW.treaties IS NULL OR NEW.treaties IN ('{}','[]','')
      )
    `,
  },
  {
    name: 'trg_summit_completeness_guard',
    table: 'summits',
    event: 'BEFORE UPDATE',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.name IS NULL OR TRIM(NEW.name) = '' OR
        NEW.host_country IS NULL OR TRIM(NEW.host_country) = '' OR
        NEW.start_date IS NULL OR
        NEW.description IS NULL OR TRIM(NEW.description) = ''
      )
    `,
  },
  {
    name: 'trg_summit_completeness_guard_ins',
    table: 'summits',
    event: 'BEFORE INSERT',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.name IS NULL OR TRIM(NEW.name) = '' OR
        NEW.host_country IS NULL OR TRIM(NEW.host_country) = '' OR
        NEW.start_date IS NULL OR
        NEW.description IS NULL OR TRIM(NEW.description) = ''
      )
    `,
  },
  {
    name: 'trg_security_event_completeness_guard',
    table: 'security_events',
    event: 'BEFORE UPDATE',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.event_date IS NULL OR
        NEW.country_code IS NULL OR TRIM(NEW.country_code) = '' OR
        NEW.event_type IS NULL OR TRIM(NEW.event_type) = '' OR
        NEW.description IS NULL OR TRIM(NEW.description) = ''
      )
    `,
  },
  {
    name: 'trg_security_event_completeness_guard_ins',
    table: 'security_events',
    event: 'BEFORE INSERT',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.event_date IS NULL OR
        NEW.country_code IS NULL OR TRIM(NEW.country_code) = '' OR
        NEW.event_type IS NULL OR TRIM(NEW.event_type) = '' OR
        NEW.description IS NULL OR TRIM(NEW.description) = ''
      )
    `,
  },
  {
    name: 'trg_news_completeness_guard',
    table: 'news',
    event: 'BEFORE UPDATE',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.title IS NULL OR TRIM(NEW.title) = '' OR
        NEW.summary IS NULL OR TRIM(NEW.summary) = '' OR
        NEW.source_url IS NULL OR TRIM(NEW.source_url) = ''
      )
    `,
  },
  {
    name: 'trg_news_completeness_guard_ins',
    table: 'news',
    event: 'BEFORE INSERT',
    condition: `
      NEW.data_completeness = 100 AND (
        NEW.title IS NULL OR TRIM(NEW.title) = '' OR
        NEW.summary IS NULL OR TRIM(NEW.summary) = '' OR
        NEW.source_url IS NULL OR TRIM(NEW.source_url) = ''
      )
    `,
  },
];

async function main() {
  for (const trg of TRIGGERS) {
    try {
      await pool.query(`DROP TRIGGER IF EXISTS \`${trg.name}\``);
      const sql = `
        CREATE TRIGGER \`${trg.name}\`
        ${trg.event} ON \`${trg.table}\`
        FOR EACH ROW
        BEGIN
          IF ${trg.condition} THEN
            SET NEW.data_completeness = NULL;
          END IF;
        END
      `;
      await pool.query(sql);
      console.log(`[trigger] Created ${trg.name} (${trg.event} ON ${trg.table})`);
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        console.log(`[trigger] Skipped ${trg.name} (table ${trg.table} does not exist)`);
        continue;
      }
      throw err;
    }
  }
  await pool.end();
}

main().catch((err) => {
  console.error('[trigger] Failed:', err);
  process.exit(1);
});
