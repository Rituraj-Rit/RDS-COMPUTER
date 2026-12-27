import assert from 'node:assert/strict';
import test from 'node:test';
import { throwDatabaseError } from '../src/utils/database.js';
import { createRetryingFetch } from '../src/utils/retryingFetch.js';

function dnsFailure() {
  const error = new TypeError('fetch failed');
  error.cause = Object.assign(new Error('Temporary DNS lookup failure.'), { code: 'EAI_AGAIN' });
  return error;
}

test('retries safe requests after temporary DNS failures with exponential delays', async () => {
  let calls = 0;
  const delays = [];
  const retryingFetch = createRetryingFetch({
    fetchImpl: async () => {
      calls += 1;
      if (calls < 3) throw dnsFailure();
      return new Response('ok');
    },
    sleep: async (milliseconds) => delays.push(milliseconds),
    baseDelayMs: 25
  });

  const response = await retryingFetch('https://example.test/data');

  assert.equal(await response.text(), 'ok');
  assert.equal(calls, 3);
  assert.deepEqual(delays, [25, 50]);
});

test('retries a write only when DNS failed before the request could be sent', async () => {
  let calls = 0;
  const retryingFetch = createRetryingFetch({
    fetchImpl: async () => {
      calls += 1;
      if (calls === 1) throw dnsFailure();
      return new Response(null, { status: 201 });
    },
    sleep: async () => {}
  });

  const response = await retryingFetch('https://example.test/data', { method: 'POST', body: '{}' });

  assert.equal(response.status, 201);
  assert.equal(calls, 2);
});

test('does not retry a write after an ambiguous connection reset', async () => {
  let calls = 0;
  const error = Object.assign(new Error('Connection reset.'), { code: 'ECONNRESET' });
  const retryingFetch = createRetryingFetch({
    fetchImpl: async () => {
      calls += 1;
      throw error;
    },
    sleep: async () => {}
  });

  await assert.rejects(
    retryingFetch('https://example.test/data', { method: 'POST', body: '{}' }),
    error
  );
  assert.equal(calls, 1);
});

test('reports temporary Supabase failures as retryable service errors', () => {
  assert.throws(
    () => throwDatabaseError({ message: 'Supabase network request failed after 3 attempts (EAI_AGAIN).' }),
    (error) => error.status === 503
      && /temporarily unavailable/.test(error.publicMessage)
      && /EAI_AGAIN/.test(error.publicMessage)
  );
});

test('maps missing schema and denied RLS operations to service and authorization statuses', () => {
  assert.throws(
    () => throwDatabaseError({ code: 'PGRST205' }),
    (error) => error.status === 503 && /schema is unavailable/.test(error.publicMessage)
  );
  assert.throws(
    () => throwDatabaseError({ code: '42501' }),
    (error) => error.status === 403 && /not authorized/.test(error.message)
  );
});
