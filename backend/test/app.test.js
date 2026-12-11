import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

// Boots the real Express app on an ephemeral port. None of these requests reach
// the database: they stop at the health route, the 404 handler or the auth guard.
let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => new Promise((resolve) => server.close(resolve)));

test('GET /api/health reports ok', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
});

test('unknown API routes return a JSON 404', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
  assert.match((await res.json()).message, /Route not found: GET \/api\/nope/);
});

test('protected routes answer 401 without a token', async () => {
  for (const path of ['/api/stores', '/api/admin/users', '/api/owner/dashboard', '/api/auth/me']) {
    const res = await fetch(`${base}${path}`);
    assert.equal(res.status, 401, path);
  }
});

test('a normal user token cannot reach admin routes', async () => {
  const { default: jwt } = await import('jsonwebtoken');
  const token = jwt.sign({ userId: 'u1', role: 'NORMAL_USER', name: 'N' }, process.env.JWT_SECRET);
  const res = await fetch(`${base}/api/admin/users`, { headers: { authorization: `Bearer ${token}` } });
  assert.equal(res.status, 403);
});

test('signup validation runs before any database call', async () => {
  const res = await fetch(`${base}/api/auth/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'short', email: 'x', password: 'a', address: '' }),
  });
  assert.equal(res.status, 400);
  assert.ok((await res.json()).errors.length >= 3);
});
