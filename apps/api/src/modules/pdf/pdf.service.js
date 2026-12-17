import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const DEFAULT_TIMEOUT_MS = Math.max(5000, Number(process.env.PDF_EXPORT_TIMEOUT_MS || 45000));
const MAX_CONCURRENCY = Math.max(1, Number(process.env.PDF_MAX_CONCURRENCY || 3));

let activePages = 0;
const waitQueue = [];

async function acquireSlot() {
  if (activePages < MAX_CONCURRENCY) {
    activePages += 1;
    return;
  }
  await new Promise((resolve) => waitQueue.push(resolve));
  activePages += 1;
}

function releaseSlot() {
  activePages = Math.max(0, activePages - 1);
  const next = waitQueue.shift();
  if (next) next();
}

async function launchBrowser() {
  const customPath = (process.env.PUPPETEER_EXECUTABLE_PATH || '').trim();
  if (customPath) {
    return puppeteer.launch({
      executablePath: customPath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });
  }

  if (process.env.NODE_ENV === 'production') {
    const executablePath = await chromium.executablePath();
    return puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath,
      headless: chromium.headless,
    });
  }

  // Local development fallback: use devDependency `puppeteer` bundled Chromium.
  const fullPuppeteer = await import('puppeteer');
  return fullPuppeteer.default.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
}

/**
 * Render HTML content or a target URL to a PDF Buffer.
 * Enforces concurrency and timeout limits from environment variables.
 */
export async function generatePdfBuffer({ html, url, options = {} }) {
  await acquireSlot();
  let browser;
  try {
    browser = await launchBrowser();
    const page = await browser.newPage();
    page.setDefaultTimeout(DEFAULT_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(DEFAULT_TIMEOUT_MS);

    if (html) {
      await page.setContent(String(html), {
        waitUntil: 'networkidle0',
        timeout: DEFAULT_TIMEOUT_MS,
      });
    } else if (url) {
      await page.goto(String(url), {
        waitUntil: 'networkidle0',
        timeout: DEFAULT_TIMEOUT_MS,
      });
    }

    const pdfOptions = {
      format: options.format || 'A4',
      printBackground: options.printBackground !== false,
      margin: options.margin || {
        top: '16mm',
        right: '14mm',
        bottom: '16mm',
        left: '14mm',
      },
      landscape: Boolean(options.landscape),
    };

    const buffer = await page.pdf(pdfOptions);
    return Buffer.from(buffer);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    releaseSlot();
  }
}
