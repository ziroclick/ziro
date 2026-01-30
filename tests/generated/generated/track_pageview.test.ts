// ------------------------------------------------------------
//  track_pageview.test.ts
// ------------------------------------------------------------
// This test uses the built‑in Node.js test runner (node:test)
// and the native assert module. No third‑party libraries are
// required. A lightweight mock for the global `fetch` API is
// provided so the implementation can be exercised without
// making real network calls.
// ------------------------------------------------------------

import { strict as assert } from 'node:assert';
import test from 'node:test';

// ---------------------------------------------------------------------
// Adjust the import path to point at the actual source file.
// The project stores the implementation in `src/track_pageview.ts`.
// Because the test runner (tsx) resolves TypeScript files
// automatically, we can import the file directly without the
// `.js` extension.
// ---------------------------------------------------------------------
import { trackPageview } from '../../src/track_pageview.js'; // ← works with tsx / ts-node

// ---------------------------------------------------------------------
// Simple in‑memory mock for `global.fetch`.
// It records the last call so the test can inspect the URL,
// HTTP method, headers and body that the implementation sends.
// ---------------------------------------------------------------------
type MockFetchCall = {
  input: RequestInfo;
  init?: RequestInit;
};

const mockFetch = (() => {
  let lastCall: MockFetchCall | null = null;

  const fn = async (input: RequestInfo, init?: RequestInit) => {
    lastCall = { input, init };
    // Return a minimal Response‑like object that the production code
    // may interact with (e.g. checking `ok` or calling `json()`).
    return {
      ok: true,
      status: 200,
      json: async () => ({}),
      text: async () => '',
    } as Response;
  };

  const getLastCall = () => lastCall;

  const reset = () => {
    lastCall = null;
  };

  return { fn, getLastCall, reset };
})();

// Install the mock for the duration of the test run.
globalThis.fetch = mockFetch.fn as typeof fetch;

// ---------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------
test('trackPageview sends the correct payload via POST', async (t) => {
  // Arrange – define a payload that the caller would pass.
  const payload = {
    event: 'pageview',
    url: 'https://example.com',
    timestamp: Date.now(),
  };

  // Act – invoke the function under test.
  await trackPageview(payload);

  // Assert – inspect what `fetch` received.
  const call = mockFetch.getLastCall();
  assert.ok(call, 'fetch was called');

  // 1. URL
  const url = typeof call!.input === 'string' ? call!.input : call!.input.toString();
  assert.ok(
    url.startsWith('http'),
    `fetch called with a valid URL (got "${url}")`
  );

  // 2. HTTP method
  assert.equal(call!.init?.method, 'POST', 'fetch method should be POST');

  // 3. Content‑Type header
  const headers = new Headers(call!.init?.headers);
  assert.equal(
    headers.get('Content-Type'),
    'application/json',
    'Content-Type must be application/json'
  );

  // 4. Body payload
  const sentBody = JSON.parse(call!.init?.body as string);
  assert.deepStrictEqual(sentBody, payload, 'payload sent via fetch matches the input');

  // Clean‑up for potential subsequent tests
  mockFetch.reset();
});