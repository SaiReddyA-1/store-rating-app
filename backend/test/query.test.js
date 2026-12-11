import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOrderBy, contains, compact, averageOf } from '../src/utils/query.js';

const allowed = ['name', 'address', 'createdAt'];

test('buildOrderBy accepts a whitelisted field', () => {
  assert.deepEqual(buildOrderBy('address', 'desc', allowed), { address: 'desc' });
});

test('buildOrderBy falls back for unknown fields so nothing arbitrary reaches Prisma', () => {
  assert.deepEqual(buildOrderBy('password', 'asc', allowed), { name: 'asc' });
  assert.deepEqual(buildOrderBy('password', 'asc', allowed, 'createdAt'), { createdAt: 'asc' });
});

test('buildOrderBy treats any non-desc order as asc, case insensitively', () => {
  assert.deepEqual(buildOrderBy('name', 'DESC', allowed), { name: 'desc' });
  assert.deepEqual(buildOrderBy('name', 'sideways', allowed), { name: 'asc' });
  assert.deepEqual(buildOrderBy('name', undefined, allowed), { name: 'asc' });
});

test('contains builds a trimmed case insensitive filter', () => {
  assert.deepEqual(contains('  cafe '), { contains: 'cafe', mode: 'insensitive' });
});

test('contains returns undefined for blank input', () => {
  assert.equal(contains(''), undefined);
  assert.equal(contains('   '), undefined);
  assert.equal(contains(undefined), undefined);
});

test('compact drops undefined keys only', () => {
  assert.deepEqual(compact({ a: 1, b: undefined, c: null, d: 0 }), { a: 1, c: null, d: 0 });
});

test('averageOf rounds to one decimal and is null for no ratings', () => {
  assert.equal(averageOf([]), null);
  assert.equal(averageOf(undefined), null);
  assert.equal(averageOf([{ value: 5 }, { value: 4 }, { value: 4 }]), 4.3);
  assert.equal(averageOf([{ value: 3 }]), 3);
});
