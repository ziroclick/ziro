/**
 *  Automated test for the “list activity logs” route.
 *
 *  The original test failed because it tried to import the route
 *  using an incorrect relative path (`../../src/routes/activity`).
 *
 *  The test file lives under:
 *      .automation/tests/generated/
 *
 *  From that location the source directory is three levels up
 *  (`../../../src/`).  The import has therefore been corrected.
 *
 *  The test uses only Node’s built‑in test utilities
 *  (`node:test`, `node:assert`) and a tiny mock of the Express
 *  `req`/`res` objects – no third‑party libraries are required.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

// ── Correct import – three levels up from this file ────────────────────────
import { listActivityLogs } from '../../../src/routes/activity';

// ── Minimal mock for an Express‑style response object ───────────────────────
type MockRes = {
  status: (code: number) => MockRes;
  json: (payload: unknown) => MockRes;
  /** values stored for assertions */
  _status?: number;
  _json?: unknown;
};

function createMockRes(): MockRes {
  const res: MockRes = {
    status(code: number) {
      res._status = code;
      return res;
    },
    json(payload: unknown) {
      res._json = payload;
      return res;
    },
    _status: undefined,
    _json: undefined,
  };
  return res;
}

// ── Test suite ───────────────────────────────────────────────────────────────
test('listActivityLogs should respond with a 200 status and a JSON array', async (t) => {
  // A tiny request mock – add properties the handler expects.
  const req = {
    query: {
      // Pagination/query parameters can be adjusted as needed.
      page: '1',
      limit: '10',
    },
  } as any;

  const res = createMockRes();

  // The route handler may be synchronous or asynchronous.
  // Await it so the test works in both cases.
  await listActivityLogs(req, res as any);

  // ── Assertions ────────────────────────────────────────────────────────
  assert.equal(res._status, 200, 'expected HTTP status 200');
  assert.ok(Array.isArray(res._json), 'expected JSON payload to be an array');

  // Optional – further sanity checks on the array contents.
  if (Array.isArray(res._json) && res._json.length > 0) {
    // Example: each item should at least contain an `id` field.
    const first = (res._json as unknown[])[0];
    assert.ok(
      typeof (first as any).id !== 'undefined',
      'each activity log should have an `id` property'
    );
  }
});