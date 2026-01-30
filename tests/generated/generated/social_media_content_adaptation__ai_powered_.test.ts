// ---------------------------------------------------------------
//  Test suite for the AI‑powered social‑media content adaptation
//  module.
// ---------------------------------------------------------------

import test from 'node:test';
import assert from 'node:assert';

// NOTE:
// The source files live in the project root's `src` directory,
// while the generated tests are under `.automation/tests/generated`.
// To reach the module we need to go up three levels:
//   .automation/tests/generated   →   ../../..
//   then into the `src` folder.
// ---------------------------------------------------------------
import { adaptContent } from '../../../src/social_media_content_adaptation_ai_powered';

/**
 * Basic sanity test – verifies that the `adaptContent` function
 * returns a string that contains the original message (with
 * platform‑specific tweaks applied by the AI).
 */
test('adaptContent should return a non‑empty string containing the input', async (t) => {
  const input = 'Check out our new product!';
  const output = adaptContent(input);

  // The function must return a string.
  assert.strictEqual(typeof output, 'string', 'adaptContent should return a string');

  // The output should not be empty.
  assert.ok(output.length > 0, 'adaptContent should not return an empty string');

  // The original message (or a clear variation of it) should be present.
  // Because the AI may add emojis, hashtags, or re‑phrase, we simply
  // ensure the core words remain.
  const normalizedInput = input.toLowerCase().replace(/[^\w\s]/g, '');
  const normalizedOutput = output.toLowerCase();

  assert.ok(
    normalizedOutput.includes('check out') &&
      normalizedOutput.includes('new product'),
    'Output should contain the key parts of the input message'
  );
});