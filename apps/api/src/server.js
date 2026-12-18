import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cron from 'node-cron';
import app from './app.js';
import { env } from './config/env.js';
import { getFeedEntries } from './config/rss-feeds.js';
import { pingDb } from './db/pool.js';
import { logMysqlStorageOnStartup } from './db/storage-stats.js';
import { ingestFromRss } from './services/ingestion.service.js';
import { refreshTrendsCache } from './services/google-trends.service.js';
import { checkAndRunAutomated10AmDigest } from './controllers/newsletter.controller.js';

async function start() {
  try {
    await pingDb();
    console.log('MySQL pool connected');
    await logMysqlStorageOnStartup();
  } catch (e) {
    console.error('MySQL connection failed:', e.message);
    process.exit(1);
  }

  const httpServer = http.createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN ? env.CORS_ORIGIN.split(',').map((s) => s.trim()) : '*',
      credentials: true,
    },
  });

  httpServer.listen(env.PORT, () => {
    console.log(`NewsFree365 API listening on http://localhost:${env.PORT}`);
  });

  setInterval(async () => {
    if (io.engine.clientsCount === 0) return;
    try {
      const headers = {};
      if (env.ADMIN_SECRET) headers['x-admin-secret'] = env.ADMIN_SECRET;
      const res = await fetch(`http://127.0.0.1:${env.PORT}/api/admin/health`, { headers });
      if (res.ok || res.status === 503) {
        const payload = await res.json();
        io.emit('health:update', payload);
      }
    } catch {
      // ignore transient errors
    }
  }, 30000);

  setInterval(async () => {
    if (io.engine.clientsCount === 0) return;
    try {
      const [cricketRes, footballRes] = await Promise.allSettled([
        fetch(`http://127.0.0.1:${env.PORT}/api/cricket/live`),
        fetch(`http://127.0.0.1:${env.PORT}/api/football/live`),
      ]);
      if (cricketRes.status === 'fulfilled' && cricketRes.value.ok) {
        io.emit('cricket:update', await cricketRes.value.json());
      }
      if (footballRes.status === 'fulfilled' && footballRes.value.ok) {
        io.emit('football:update', await footballRes.value.json());
      }
    } catch {
      // ignore transient errors
    }
  }, 30000);

  const feedCount = getFeedEntries(env).length;
  if (env.CRON_ENABLED && !env.WORKER_ENABLED) {
    // When WORKER_ENABLED=true a dedicated newsfree365-worker PM2 process
    // runs the monitoring service — skip it here to avoid double-monitoring.
    const pollIntervalMs = Math.max(10000, env.RSS_POLL_INTERVAL || 60000);
    let isRssRunning = false;
    const runRssMonitor = async () => {
      if (isRssRunning) return;
      isRssRunning = true;
      console.log('[cron] RSS monitoring pass starting…');
      try {
        const { checkAllFeeds } = await import('./services/rss-monitor.service.js');
        const r = await checkAllFeeds();
        console.log(`[cron] RSS monitoring done: ${r.created} created, ${r.skipped} skipped, ${r.errors?.length || 0} errors`);
      } catch (e) {
        console.error('[cron] RSS monitoring error:', e);
      } finally {
        isRssRunning = false;
      }
    };
    setTimeout(runRssMonitor, 6000);
    setInterval(runRssMonitor, pollIntervalMs);
    console.log(`Cron: RSS monitoring scheduled every ${pollIntervalMs / 1000}s (${pollIntervalMs}ms)`);
  } else if (env.WORKER_ENABLED) {
    console.log('Cron: RSS monitoring delegated to newsfree365-worker process.');
  }

  if (env.CRON_ENABLED && env.TRENDS_ENABLED && env.TRENDS_CRON) {
    cron.schedule(env.TRENDS_CRON, async () => {
      console.log('[cron] Google Trends refresh starting…');
      try {
        const r = await refreshTrendsCache();
        console.log('[cron] trends done:', r);
      } catch (e) {
        console.error('[cron] trends error:', e);
      }
    });
    console.log(`Cron: Google Trends refresh (${env.TRENDS_CRON}, geo=${env.TRENDS_GEO})`);
  }

  if (env.CRON_ENABLED) {
    // Daily 10:00 AM Newsletter check (auto-broadcasts top stories if not sent manually today)
    cron.schedule('0 10 * * *', async () => {
      console.log('[cron] Checking 10:00 AM daily newsletter status…');
      try {
        const r = await checkAndRunAutomated10AmDigest();
        console.log('[cron] 10:00 AM newsletter result:', r);
      } catch (e) {
        console.error('[cron] 10:00 AM newsletter error:', e);
      }
    });
  }
}

import { closeBrowser, warmBrowser } from './modules/pdf-export/puppeteerManager.js';

start();

if (process.env.PDF_EXPORT_WARM === 'true') {
  warmBrowser();
}

async function shutdown(signal) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  await closeBrowser();
  process.exit(0);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
