/**
 * Rate-limit-safe HTTP client built on native fetch.
 * Provides concurrency throttling, exponential backoff retries, and timeouts.
 */

const DEFAULT_MAX_CONCURRENT = 5;
const DEFAULT_RETRIES = 3;
const DEFAULT_BASE_DELAY_MS = 600;
const DEFAULT_TIMEOUT_MS = 20000;

/**
 * Simple semaphore for bounding concurrent in-flight requests.
 */
export function createConcurrencyLimiter(maxConcurrent = DEFAULT_MAX_CONCURRENT) {
  let active = 0;
  const queue = [];

  const next = () => {
    if (active >= maxConcurrent || queue.length === 0) return;
    active += 1;
    const { fn, resolve, reject } = queue.shift();
    Promise.resolve()
      .then(fn)
      .then(resolve, reject)
      .finally(() => {
        active -= 1;
        next();
      });
  };

  return (fn) =>
    new Promise((resolve, reject) => {
      queue.push({ fn, resolve, reject });
      next();
    });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch a URL with retries and exponential backoff.
 * Retries on network errors, 429 (Too Many Requests), and 5xx responses.
 */
export async function fetchWithRetry(
  url,
  {
    retries = DEFAULT_RETRIES,
    baseDelayMs = DEFAULT_BASE_DELAY_MS,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    headers = {},
    responseType = 'json',
  } = {}
) {
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'NewsFree365-CountrySync/1.0',
          Accept: responseType === 'json' ? 'application/json' : 'text/plain, text/csv, */*',
          ...headers,
        },
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (res.status === 429 || (res.status >= 500 && res.status < 600)) {
        const retryAfter = Number(res.headers.get('retry-after'));
        const delayMs =
          Number.isFinite(retryAfter) && retryAfter > 0
            ? retryAfter * 1000
            : baseDelayMs * 2 ** (attempt - 1) + Math.floor(Math.random() * 200);
        const err = new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
        err.status = res.status;
        lastError = err;
        if (attempt < retries) {
          await sleep(delayMs);
          continue;
        }
        throw err;
      }

      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
        err.status = res.status;
        throw err;
      }

      return responseType === 'text' ? await res.text() : await res.json();
    } catch (err) {
      lastError = err;
      const isRetryable =
        err.name === 'TimeoutError' ||
        err.name === 'AbortError' ||
        err.status === 429 ||
        (err.status >= 500 && err.status < 600) ||
        err.code === 'ECONNRESET' ||
        err.code === 'ETIMEDOUT' ||
        err.cause?.code === 'ECONNRESET' ||
        err.cause?.code === 'ETIMEDOUT';

      if (!isRetryable || attempt >= retries) {
        throw lastError;
      }

      const delayMs = baseDelayMs * 2 ** (attempt - 1) + Math.floor(Math.random() * 200);
      await sleep(delayMs);
    }
  }

  throw lastError;
}
