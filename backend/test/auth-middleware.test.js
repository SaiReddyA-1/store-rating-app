import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authenticateToken, authorizeRoles } from '../src/middleware/authMiddleware.js';

process.env.JWT_SECRET = 'test-secret';

// Minimal stand-ins for Express req, res and next.
const makeRes = () => {
  const res = { statusCode: 200, body: undefined };
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (body) => ((res.body = body), res);
  return res;
};

const run = (middleware, req) => {
  const res = makeRes();
  let nextCalled = false;
  middleware(req, res, () => (nextCalled = true));
  return { res, nextCalled };
};

const sign = (payload, opts = {}) => jwt.sign(payload, process.env.JWT_SECRET, opts);

test('authenticateToken rejects a request with no header', () => {
  const { res, nextCalled } = run(authenticateToken, { headers: {} });
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.message, 'Access token missing');
  assert.equal(nextCalled, false);
});

test('authenticateToken rejects a token signed with another secret', () => {
  const bad = jwt.sign({ userId: 'u1', role: 'ADMIN' }, 'other-secret');
  const { res, nextCalled } = run(authenticateToken, {
    headers: { authorization: `Bearer ${bad}` },
  });
  assert.equal(res.statusCode, 401);
  assert.equal(nextCalled, false);
});

test('authenticateToken rejects an expired token', () => {
  const expired = sign({ userId: 'u1', role: 'NORMAL_USER' }, { expiresIn: -10 });
  const { res, nextCalled } = run(authenticateToken, {
    headers: { authorization: `Bearer ${expired}` },
  });
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.message, 'Invalid or expired token');
  assert.equal(nextCalled, false);
});

test('authenticateToken attaches the decoded payload for a valid token', () => {
  const token = sign({ userId: 'u1', role: 'STORE_OWNER', name: 'Owner' });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const { nextCalled } = run(authenticateToken, req);
  assert.equal(nextCalled, true);
  assert.equal(req.user.userId, 'u1');
  assert.equal(req.user.role, 'STORE_OWNER');
});

test('authorizeRoles lets an allowed role through', () => {
  const { nextCalled } = run(authorizeRoles('ADMIN', 'STORE_OWNER'), { user: { role: 'ADMIN' } });
  assert.equal(nextCalled, true);
});

test('authorizeRoles denies other roles and missing users with 403', () => {
  for (const req of [{ user: { role: 'NORMAL_USER' } }, {}]) {
    const { res, nextCalled } = run(authorizeRoles('ADMIN'), req);
    assert.equal(res.statusCode, 403);
    assert.equal(nextCalled, false);
  }
});
