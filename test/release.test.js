const { test } = require('node:test');
const assert = require('node:assert/strict');
test('release demonstration: health status contract', () => {
  // Intentionally wrong expectation for the required failed-build demonstration.
  assert.equal('ok', 'unhealthy');
});
