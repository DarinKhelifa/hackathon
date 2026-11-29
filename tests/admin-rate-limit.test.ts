import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTestServer, postJson } from './testServer';

process.env.NODE_ENV = 'production';
process.env.ADMIN_EMAIL = 'admin@example.test';
process.env.ADMIN_PASSWORD = 'test-admin-password-5924';
process.env.ADMIN_TOKEN_SECRET = 'test-only-signing-secret-1234567890';

test('five incorrect credential attempts lock the client out for one minute', async t => {
  const server = await createTestServer();
  t.after(server.close);

  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const response = await postJson(`${server.baseUrl}/api/admin/login`, {
      email: process.env.ADMIN_EMAIL,
      password: 'wrong-password',
    });
    assert.equal(response.status, 401, `attempt ${attempt} should be rejected`);
  }

  const fifthAttempt = await postJson(`${server.baseUrl}/api/admin/login`, {
    email: process.env.ADMIN_EMAIL,
    password: 'wrong-password',
  });
  assert.equal(fifthAttempt.status, 429);
  assert.equal(fifthAttempt.headers.get('retry-after'), '60');

  const lockedOut = await postJson(`${server.baseUrl}/api/admin/login`, {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  assert.equal(lockedOut.status, 429);
});
