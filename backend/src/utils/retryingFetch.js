const retryableNetworkCodes = new Set([
  'EAI_AGAIN',
  'EAI_FAIL',
  'ENOTFOUND',
  'ECONNRESET',
  'ECONNREFUSED',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ETIMEDOUT',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_SOCKET'
]);
const dnsFailureCodes = new Set(['EAI_AGAIN', 'EAI_FAIL', 'ENOTFOUND']);
const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);

export function getNetworkErrorCode(error) {
  const visited = new Set();
  for (let current = error; current && typeof current === 'object' && !visited.has(current); current = current.cause) {
    visited.add(current);
    if (retryableNetworkCodes.has(current.code)) return current.code;
    const messageCode = /\b(EAI_AGAIN|EAI_FAIL|ENOTFOUND|ECONNRESET|ECONNREFUSED|EHOSTUNREACH|ENETUNREACH|ETIMEDOUT|UND_ERR_CONNECT_TIMEOUT|UND_ERR_SOCKET)\b/
      .exec(current.message || '')?.[1];
    if (messageCode) return messageCode;
  }
  return null;
}

export function isNetworkFailure(error) {
  return Boolean(
    getNetworkErrorCode(error)
    || /(?:fetch failed|network request failed|failed to fetch)/i.test(
      `${error?.message || ''} ${error?.details || ''}`
    )
  );
}

function shouldRetry(error, method) {
  const code = getNetworkErrorCode(error);
  if (safeMethods.has(method)) {
    return Boolean(code || /fetch failed/i.test(error?.message || ''));
  }
  return dnsFailureCodes.has(code);
}

export function createRetryingFetch({
  fetchImpl = globalThis.fetch?.bind(globalThis),
  sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
  maxAttempts = 3,
  baseDelayMs = 200
} = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('A Fetch API implementation is required for Supabase requests.');
  }

  return async function retryingFetch(input, init) {
    const requestMethod = init?.method
      || (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET');
    const method = String(requestMethod).toUpperCase();

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const requestInput = typeof Request !== 'undefined' && input instanceof Request
          ? input.clone()
          : input;
        return await fetchImpl(requestInput, init);
      } catch (error) {
        if (!shouldRetry(error, method)) throw error;
        if (attempt === maxAttempts - 1) {
          const code = getNetworkErrorCode(error);
          throw new Error(
            `Supabase network request failed after ${maxAttempts} attempts${code ? ` (${code})` : ''}.`,
            { cause: error }
          );
        }
        await sleep(baseDelayMs * (2 ** attempt));
      }
    }

    throw new Error('Supabase network request failed without a response.');
  };
}
