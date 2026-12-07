
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

const root = __dirname;
const prodEnvPath = path.join(root, '.env.production');
const sharedEnvPath = path.join(root, '.env');

const fileEnv = {
  ...dotenv.parse(fs.existsSync(sharedEnvPath) ? fs.readFileSync(sharedEnvPath) : ''),
  ...dotenv.parse(fs.existsSync(prodEnvPath) ? fs.readFileSync(prodEnvPath) : ''),
};

const webPort = String(fileEnv.WEB_PORT || process.env.WEB_PORT || '3050');
const adminPort = String(fileEnv.ADMIN_PORT || process.env.ADMIN_PORT || '3055');
const apiPort = String(fileEnv.API_PORT || process.env.API_PORT || '4050');

module.exports = {
  apps: [
    // ─────────────────────────────────────────────────────────────────────────
    // DATABASE — MariaDB / MySQL Server on port 3306
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'newsfree365-mysql',
      cwd: root,
      script: path.join(root, 'scripts', 'mysql-daemon.mjs'),
      interpreter: 'node',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '800M',
    },

    // ─────────────────────────────────────────────────────────────────────────
    // WORKER — RSS ingestion cron (runs independently, NEVER scales > 1)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'newsfree365-worker',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/worker.js',
      interpreter: 'node',
      instances: 1,          // MUST be 1 — only one worker runs crons
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env_production: {
        NODE_ENV: 'production',
        API_PORT: apiPort,
        PORT: apiPort,
        WORKER_ENABLED: 'true',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COUNTRY DATA SYNC — Weekly Phase 2 worker (runs once and exits)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'country-data-sync',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/countryDataSync.worker.js',
      interpreter: 'node',
      cron_restart: '0 3 * * 1',   // every Monday 03:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // RELATIONSHIP SYNC — Weekly Phase 6.5 worker (Tuesday 05:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'relationship-sync',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/relationshipSync.worker.js',
      interpreter: 'node',
      cron_restart: '0 5 * * 2',   // every Tuesday 05:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },
    {
      name: 'security-sync',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/securitySync.worker.js',
      interpreter: 'node',
      cron_restart: '0 6 * * *',   // daily at 06:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // SECURITY SYNC — Daily ACLED security events worker (06:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'security-sync',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/securitySync.worker.js',
      interpreter: 'node',
      cron_restart: '0 6 * * *',   // daily at 06:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // LEADER SCRAPER — Weekly Head-of-State review queue worker
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'leader-scraper',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/leaderScraper.worker.js',
      interpreter: 'node',
      cron_restart: '0 4 * * 1',   // every Monday 04:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // API — Express backend on port 4050
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'newsfree365-api',
      cwd: path.join(root, 'apps/api'),
      script: 'src/server.js',
      interpreter: 'node',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env_production: {
        NODE_ENV: 'production',
        API_PORT: apiPort,
        PORT: apiPort,
        WORKER_ENABLED: 'true',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COUNTRY DATA SYNC — Weekly Phase 2 worker (runs once and exits)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'country-data-sync',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/countryDataSync.worker.js',
      interpreter: 'node',
      cron_restart: '0 3 * * 1',   // every Monday 03:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // RELATIONSHIP SYNC — Weekly Phase 6.5 worker (Tuesday 05:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'relationship-sync',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/relationshipSync.worker.js',
      interpreter: 'node',
      cron_restart: '0 5 * * 2',   // every Tuesday 05:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },
    {
      name: 'security-sync',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/securitySync.worker.js',
      interpreter: 'node',
      cron_restart: '0 6 * * *',   // daily at 06:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // SECURITY SYNC — Daily ACLED security events worker (06:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'security-sync',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/securitySync.worker.js',
      interpreter: 'node',
      cron_restart: '0 6 * * *',   // daily at 06:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // LEADER SCRAPER — Weekly Head-of-State review queue worker
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'leader-scraper',
      cwd: path.join(root, 'apps/api'),
      script: 'src/workers/leaderScraper.worker.js',
      interpreter: 'node',
      cron_restart: '0 4 * * 1',   // every Monday 04:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // COMPLETENESS RECOMPUTE — Nightly safety net (02:00)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'recompute-completeness',
      cwd: root,
      script: 'scripts/recompute-all-completeness.js',
      interpreter: 'node',
      cron_restart: '0 2 * * *',   // daily at 02:00
      autorestart: false,
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // WEB — Next.js frontend on port 3050
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'newsfree365-web',
      cwd: path.join(root, 'apps/web'),
      script: path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next'),
      args: `start -p ${webPort}`,
      interpreter: 'node',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env_production: {
        NODE_ENV: 'production',
        WEB_PORT: webPort,
        PORT: webPort,
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // ADMIN — Separated Next.js Admin Portal on port 3055 (admin.newsfree365.live)
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'newsfree365-admin',
      cwd: path.join(root, 'apps/admin'),
      script: path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next'),
      args: `start -p ${adminPort}`,
      interpreter: 'node',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env_production: {
        NODE_ENV: 'production',
        ADMIN_PORT: adminPort,
        PORT: adminPort,
        ...fileEnv,
      },
    },

    // ─────────────────────────────────────────────────────────────────────────
    // CADDY REVERSE PROXY — Automatic HTTPS & Edge Routing
    // ─────────────────────────────────────────────────────────────────────────
    {
      name: 'newsfree365-caddy',
      cwd: root,
      script: path.join(root, 'scripts', 'caddy-daemon.mjs'),
      interpreter: 'node',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
    },
  ],
};
