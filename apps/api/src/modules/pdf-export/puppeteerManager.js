import { pdfLogger } from './pdf.logger.js';

const MAX_CONCURRENT_PAGES = Math.max(1, Number(process.env.PDF_MAX_CONCURRENCY) || 3);
const PDF_EXPORT_TIMEOUT_MS = Math.max(1000, Number(process.env.PDF_EXPORT_TIMEOUT_MS) || 30000);

const LAUNCH_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--font-render-hinting=none',
  '--disable-gpu',
];

let activePages = 0;
const waitQueue = [];

async function launchBrowser() {
  const isServerless = Boolean(
    process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.VERCEL
  );

  if (isServerless) {
    try {
      const [{ default: puppeteerCore }, { default: chromium }] = await Promise.all([
        import('puppeteer-core'),
        import('@sparticuz/chromium'),
      ]);

      pdfLogger.info('Launching serverless Puppeteer (puppeteer-core + @sparticuz/chromium)');
      return await puppeteerCore.launch({
        args: [...chromium.args, ...LAUNCH_ARGS],
        defaultViewport: chromium.defaultViewport,
        executablePath: await chromium.executablePath(),
        headless: chromium.headless,
      });
    } catch (err) {
      const error = new Error(
        'Serverless PDF export requires "puppeteer-core" and "@sparticuz/chromium" to be installed.'
      );
      error.statusCode = 503;
      error.cause = err;
      throw error;
    }
  }

  // Local / standard Node environment: prefer full puppeteer, fallback to puppeteer-core + PUPPETEER_EXECUTABLE_PATH
  try {
    const mod = await import('puppeteer');
    const puppeteer = mod.default || mod;
    pdfLogger.info('Launching Puppeteer browser singleton');
    return await puppeteer.launch({
      headless: true,
      args: LAUNCH_ARGS,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    });
  } catch (puppeteerErr) {
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      try {
        const mod = await import('puppeteer-core');
        const puppeteerCore = mod.default || mod;
        pdfLogger.info('Launching puppeteer-core with PUPPETEER_EXECUTABLE_PATH');
        return await puppeteerCore.launch({
          headless: true,
          args: LAUNCH_ARGS,
          executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
        });
      } catch (coreErr) {
        const error = new Error(
          'Failed to launch puppeteer-core with PUPPETEER_EXECUTABLE_PATH.'
        );
        error.statusCode = 503;
        error.cause = coreErr;
        throw error;
      }
    }

    const error = new Error(
      'Puppeteer is not installed. Run "npm install puppeteer" in apps/api (or set PUPPETEER_EXECUTABLE_PATH with puppeteer-core).'
    );
    error.statusCode = 503;
    error.cause = puppeteerErr;
    throw error;
  }
}

async function getBrowser() {
  if (globalThis.__pdfBrowser?.connected) {
    return globalThis.__pdfBrowser;
  }

  if (globalThis.__pdfBrowserPromise) {
    return globalThis.__pdfBrowserPromise;
  }

  globalThis.__pdfBrowserPromise = (async () => {
    try {
      const browser = await launchBrowser();
      globalThis.__pdfBrowser = browser;

      browser.on('disconnected', () => {
        pdfLogger.warn('Puppeteer browser disconnected; clearing singleton');
        globalThis.__pdfBrowser = null;
        globalThis.__pdfBrowserPromise = null;
      });

      return browser;
    } catch (err) {
      globalThis.__pdfBrowser = null;
      throw err;
    } finally {
      globalThis.__pdfBrowserPromise = null;
    }
  })();

  return globalThis.__pdfBrowserPromise;
}

function acquireSlot() {
  if (activePages < MAX_CONCURRENT_PAGES) {
    activePages += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waitQueue.push(resolve);
  });
}

function releaseSlot() {
  activePages = Math.max(0, activePages - 1);
  if (waitQueue.length > 0 && activePages < MAX_CONCURRENT_PAGES) {
    const next = waitQueue.shift();
    activePages += 1;
    next();
  }
}

/**
 * Executes a callback with a managed Puppeteer Page under a concurrency limiter.
 * @template T
 * @param {(page: import('puppeteer').Page) => Promise<T>} fn
 * @returns {Promise<T>}
 */
export async function withPage(fn) {
  await acquireSlot();
  let page = null;
  try {
    const browser = await getBrowser();
    page = await browser.newPage();
    page.setDefaultTimeout(PDF_EXPORT_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(PDF_EXPORT_TIMEOUT_MS);
    return await fn(page);
  } finally {
    if (page) {
      try {
        await page.close();
      } catch (closeErr) {
        pdfLogger.warn('Failed to close Puppeteer page', { error: closeErr.message });
      }
    }
    releaseSlot();
  }
}

/**
 * Optionally warms the browser singleton at server boot.
 */
export async function warmBrowser() {
  try {
    await getBrowser();
    pdfLogger.info('PDF browser singleton warmed');
  } catch (err) {
    pdfLogger.warn('PDF browser warm-up skipped', { error: err.message });
  }
}

/**
 * Gracefully closes the shared Puppeteer browser singleton.
 */
export async function closeBrowser() {
  const browser = globalThis.__pdfBrowser;
  if (!browser) return;
  try {
    await browser.close();
    pdfLogger.info('Closed Puppeteer browser singleton');
  } catch (err) {
    pdfLogger.warn('Error closing Puppeteer browser', { error: err.message });
  } finally {
    globalThis.__pdfBrowser = null;
    globalThis.__pdfBrowserPromise = null;
  }
}
