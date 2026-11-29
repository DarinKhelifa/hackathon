import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTestServer, postJson } from './testServer';

process.env.NODE_ENV = 'production';
process.env.ADMIN_EMAIL = 'admin@example.test';
process.env.ADMIN_PASSWORD = 'test-admin-password-5924';
process.env.ADMIN_TOKEN_SECRET = 'test-only-signing-secret-1234567890';

test('admin endpoints require a signed session and logout revokes it', async t => {
  const server = await createTestServer();
  t.after(server.close);

  const unauthorized = await fetch(`${server.baseUrl}/api/admin/stats`);
  assert.equal(unauthorized.status, 401);

  const login = await postJson(`${server.baseUrl}/api/admin/login`, {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  assert.equal(login.status, 200);
  const { token } = await login.json() as { token: string };
  assert.notEqual(token, process.env.ADMIN_PASSWORD);
  assert.equal(token.split('.').length, 2);

  const incorrectPassword = await postJson(`${server.baseUrl}/api/admin/login`, {
    email: process.env.ADMIN_EMAIL,
    password: 'incorrect-password',
  });
  assert.equal(incorrectPassword.status, 401);

  const authorized = await fetch(`${server.baseUrl}/api/admin/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(authorized.status, 200);

  const unknownAdminEndpoint = await fetch(`${server.baseUrl}/api/admin/private-resource`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(unknownAdminEndpoint.status, 404);

  const logout = await postJson(`${server.baseUrl}/api/admin/logout`, {}, token);
  assert.equal(logout.status, 200);
  const revoked = await fetch(`${server.baseUrl}/api/admin/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(revoked.status, 401);
});
